/* Reading plans + streak, reading groups, listening (text to speech), learning verses by heart,
 * the rosary / Way of the Cross, Lectio Divina, gospel parallels, people & places, reporting a
 * mistake, and the daily reminder. Uses window.AppAPI from js/app.js (loaded before this file);
 * the data is in js/parallels.js, js/names.js and js/prayers.js. README → Features. */
(function () {
  'use strict';
  const A = window.AppAPI;
  if (!A) return;
  const { $, $$, esc, LS, P, user, cur, selection, toast, Cloud } = A;
  const CAT = A.CAT;
  const today = () => A.isoDay(new Date());
  const addDays = (iso, n) => { const d = A.dayOf(iso); d.setDate(d.getDate() + n); return A.isoDay(d); };
  const daysBetween = (a, b) => Math.round((A.dayOf(b) - A.dayOf(a)) / 864e5);
  const chapterItems = (b, c) => { const bk = A.bookMap.get(b); return bk ? bk.chapters.get(c) : null; };
  const shortName = (id) => (A.catById.get(id) || {}).short || A.bookName(id);

  // 'LUK 1:26-38' / 'MRK 8:34-9:1' → { b, c, v, c2, v2 }
  function parseRef(s) {
    const m = /^(\S+) (\d+):(\d+)(?:-(?:(\d+):)?(\d+))?$/.exec(s || '');
    if (!m) return null;
    return { b: m[1], c: +m[2], v: +m[3], c2: m[4] ? +m[4] : +m[2], v2: m[5] ? +m[5] : +m[3] };
  }
  const lastVerse = (b, c) => { const it = chapterItems(b, c); return it ? Math.max(0, ...P.verseMap(it).keys()) : 0; };
  // the reference in the lectionary format js/app.js reads: "8:34-38; 9:1"
  function lectRef(r) {
    if (r.c2 === r.c) return `${r.c}:${r.v}${r.v2 > r.v ? '-' + r.v2 : ''}`;
    return `${r.c}:${r.v}-${lastVerse(r.b, r.c) || r.v}; ${r.c2}:1${r.v2 > 1 ? '-' + r.v2 : ''}`;
  }
  const refLabel = (r) => `${A.bookName(r.b)} ${r.c}:${r.v}` + (r.c2 !== r.c ? `–${r.c2}:${r.v2}` : r.v2 > r.v ? `-${r.v2}` : '');
  const passageHtml = (r) => A.lectText(r.b, lectRef(r), r.b === 'PSA').html || '<p class="hint">ഈ ഭാഗം ആപ്പിൽ ഇതുവരെ ഇല്ല.</p>';
  const goData = (r) => `${r.b}/${r.c}/${r.v}/${r.c2 === r.c && r.v2 > r.v ? r.v2 : ''}`;
  function openGo(dlg, data) {
    const [b, c, v, ve] = data.split('/');
    A.openFromList(dlg, b, +c, v ? { verse: +v, verseEnd: ve ? +ve : null } : undefined);
  }
  // a list dialog whose items open a place: Back from there shows it again (js/app.js, LISTS).
  // render(view) draws a view by its name (d.dataset.view); a page opened inside it (a person,
  // one parallel) is a step, see stepTo: Back returns to the view it came from, also after the
  // reader was opened from that page and Back brought it back.
  const views = {};
  function listDialog(id, render) {
    const d = $('#' + id);
    views[id] = render;
    A.LISTS[id] = {
      save: () => ({ top: $('.sheet-body', d).scrollTop, view: d.dataset.view || '', back: d.dataset.backView || '' }),
      restore(s) { render(s.view); $('.sheet-body', d).scrollTop = s.top; },
      back(s) { d.dataset.backView = ''; render(s.back); },
    };
    d.addEventListener('click', (e) => {
      const g = e.target.closest('[data-open]');
      if (g) openGo(d, g.dataset.open);
    });
    return d;
  }
  // the page now shown in d was opened from view back: Back (and the step's history entry) returns there
  function stepTo(d, back) {
    d.dataset.backView = back;
    A.pushStep(d, () => { d.dataset.backView = ''; views[d.id](back); });
  }

  // ======================= streak: the days something was read =======================
  // user.days[YYYY-MM-DD] = time: a plan day finished, the day's readings marked read, or a
  // chapter read to its end (synced with the account like highlights)
  function markDay() {
    const t = today();
    if (user.days[t]) return;
    user.days[t] = Date.now();
    A.saveUser();
  }
  function streak() {
    const has = (iso) => !!user.days[iso];
    let d = today(), n = 0;
    if (!has(d)) d = addDays(d, -1);
    while (has(d)) { n++; d = addDays(d, -1); }
    let best = 0, run = 0, prev = null;
    for (const k of Object.keys(user.days).sort()) {
      run = prev && daysBetween(prev, k) === 1 ? run + 1 : 1;
      best = Math.max(best, run);
      prev = k;
    }
    return { n, best: Math.max(best, n), today: has(today()), total: Object.keys(user.days).length };
  }
  // a chapter scrolled to its end after reading it for a while counts as read
  let readSince = 0, readKey = '';
  A.hooks.render.push(() => { readSince = Date.now(); readKey = `${cur.book}.${cur.chapter}`; });
  window.addEventListener('scroll', A.debounce(() => {
    if (!cur.book || readKey !== `${cur.book}.${cur.chapter}` || Date.now() - readSince < 20000) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (max > 0 && window.scrollY / max < 0.95) return;
    readKey = '';
    chapterFinished(cur.book, cur.chapter);
  }, 400), { passive: true });
  // the day's Mass readings marked read
  $('#dlgReadings').addEventListener('click', (e) => {
    if (!e.target.closest('[data-lect-done]')) return;
    setTimeout(() => { const day = A.lectDay; if (day && day.d === today() && $('#readingsBody .lect-done.is-done')) markDay(); }, 0);
  });

  // ======================= reading plans =======================
  const chaptersOf = (ids) => ids.flatMap((id) => { const b = A.catById.get(id); return b ? Array.from({ length: b.chapters }, (_, i) => `${id}.${i + 1}`) : []; });
  const split = (list, n) => Array.from({ length: n }, (_, i) => list.slice(Math.floor(i * list.length / n), Math.floor((i + 1) * list.length / n)));
  const OT = CAT.filter((b) => b.testament === 'OT').map((b) => b.id);
  const NT = CAT.filter((b) => b.testament === 'NT').map((b) => b.id);
  // the days come from the book list's chapter counts (js/books.js), so a plan never shifts
  const PLANS = [
    { id: 'year', name: 'ബൈബിൾ ഒരു വർഷത്തിൽ', desc: 'പഴയ നിയമവും പുതിയ നിയമവും ഒപ്പത്തിനൊപ്പം — 365 ദിവസം കൊണ്ട് മുഴുവൻ ബൈബിൾ',
      make: () => { const o = split(chaptersOf(OT), 365), n = split(chaptersOf(NT), 365); return o.map((d, i) => d.concat(n[i])); } },
    { id: 'nt90', name: 'പുതിയ നിയമം 90 ദിവസത്തിൽ', desc: 'മത്തായി മുതൽ വെളിപാട് വരെ, ദിവസവും മൂന്ന് അധ്യായത്തോളം', make: () => split(chaptersOf(NT), 90) },
    { id: 'gospels40', name: 'നാല് സുവിശേഷങ്ങൾ 40 ദിവസത്തിൽ', desc: 'മത്തായി, മർക്കോസ്, ലൂക്കാ, യോഹന്നാൻ', make: () => split(chaptersOf(['MAT', 'MRK', 'LUK', 'JHN']), 40) },
    { id: 'acts28', name: 'അപ്പസ്തോലപ്രവർത്തനങ്ങൾ 28 ദിവസത്തിൽ', desc: 'ദിവസവും ഒരു അധ്യായം — ആദിമസഭയുടെ കഥ', make: () => split(chaptersOf(['ACT']), 28) },
    { id: 'psalms30', name: 'സങ്കീർത്തനങ്ങൾ 30 ദിവസത്തിൽ', desc: 'ദിവസവും അഞ്ച് സങ്കീർത്തനങ്ങൾ', make: () => split(chaptersOf(['PSA']), 30) },
    { id: 'prov31', name: 'സുഭാഷിതങ്ങൾ ഒരു മാസത്തിൽ', desc: 'ദിവസവും ഒരു അധ്യായം — 31 ദിവസം', make: () => split(chaptersOf(['PRO']), 31) },
  ];
  const planById = new Map(PLANS.map((p) => [p.id, p]));
  const daysCache = new Map();
  const planDays = (id) => { if (!daysCache.has(id)) daysCache.set(id, planById.get(id).make()); return daysCache.get(id); };
  // "ഉത്പത്തി 1–3 · മത്തായി 1"
  function dayLabel(chs, short) {
    const groups = [];
    for (const k of chs) {
      const [b, c] = k.split('.');
      const g = groups[groups.length - 1];
      if (g && g.b === b && g.z === +c - 1) g.z = +c; else groups.push({ b, a: +c, z: +c });
    }
    return groups.map((g) => `${short ? shortName(g.b) : A.bookName(g.b)} ${g.a}${g.z > g.a ? '–' + g.z : ''}`).join(' · ');
  }
  const activePlans = () => Object.keys(user.plans).filter((id) => planById.has(id) && user.plans[id]);
  const planState = (id) => {
    const s = user.plans[id];
    const done = new Set(s.done || []);
    const days = planDays(id);
    const dueDay = Math.min(days.length, Math.max(1, daysBetween(s.start, today()) + 1));
    let next = 1;
    while (next <= days.length && done.has(next)) next++;
    return { s, done, days, dueDay, next: next > days.length ? null : next };
  };
  function savePlan(id, s) {
    s.t = Date.now();
    user.plans[id] = s;
    A.saveUser();
    if (s.group) pushGroup(id);
  }
  function setDayDone(id, day, on) {
    const s = Object.assign({}, user.plans[id]);
    const done = new Set(s.done || []);
    if (on) done.add(day); else done.delete(day);
    s.done = [...done].sort((a, b) => a - b);
    if (on) s.part = (s.part || []).filter((k) => !planDays(id)[day - 1].includes(k));
    savePlan(id, s);
    if (on) {
      markDay();
      if (done.size === planDays(id).length) toast('🎉 ' + planById.get(id).name + ' പൂർത്തിയായി!', 5000);
    }
  }
  // a chapter read to the end: it counts for the next unfinished day of each plan that has it
  function chapterFinished(b, c) {
    markDay();
    const k = `${b}.${c}`;
    for (const id of activePlans()) {
      const st = planState(id);
      if (!st.next) continue;
      const chs = st.days[st.next - 1];
      if (!chs.includes(k)) continue;
      const part = new Set(st.s.part || []);
      part.add(k);
      if (chs.every((x) => part.has(x))) {
        setDayDone(id, st.next, true);
        toast(`${planById.get(id).name}: ദിവസം ${st.next} പൂർത്തിയായി ✓`, 3500);
      } else savePlan(id, Object.assign({}, st.s, { part: [...part] }));
    }
    if ($('#dlgPlans').open) renderPlans();
  }

  const dlgPlans = listDialog('dlgPlans', () => renderPlans());
  function openPlans() { A.openDialog(dlgPlans); renderPlans(); refreshGroups(); }
  const WD_SHORT = ['ഞാ', 'തി', 'ചൊ', 'ബു', 'വ്യാ', 'വെ', 'ശ'];
  const pct = (a, b) => Math.round((100 * a) / Math.max(1, b));

  function renderPlans() {
    const body = $('#plansBody');
    const st = streak();
    const week = Array.from({ length: 7 }, (_, i) => addDays(today(), i - 6));
    const active = activePlans();
    let html = `<div class="streak-card">
        <div class="streak-num"><span class="flame">🔥</span><b>${st.n}</b><small>ദിവസം<br>തുടർച്ചയായി</small></div>
        <div class="streak-week">${week.map((d) => `<span class="${user.days[d] ? 'on' : ''}${d === today() ? ' today' : ''}"><i></i>${WD_SHORT[A.dayOf(d).getDay()]}</span>`).join('')}</div>
        <div class="streak-meta">${st.today ? 'ഇന്നത്തെ വായന ✓' : 'ഇന്ന് ഒരു അധ്യായം മുഴുവൻ വായിച്ചാൽ ✓'} · ഏറ്റവും നീണ്ടത്: ${st.best} · ആകെ ${st.total} ദിവസം</div>
      </div>`;
    if (active.length) html += '<h3 class="sec-label">എന്റെ പദ്ധതികൾ</h3>';
    for (const id of active) html += planCard(id);
    html += `<div class="join-card"><h3 class="sec-label">ഗ്രൂപ്പായി വായിക്കുക</h3>
        <p class="hint">കുടുംബമോ പ്രാർത്ഥനാ ഗ്രൂപ്പോ ഒരുമിച്ച് ഒരു പദ്ധതി വായിക്കാം: ഒരാൾ പദ്ധതിയിൽ “ഗ്രൂപ്പ് ഉണ്ടാക്കുക” അമർത്തി കോഡ് പങ്കിടുക, മറ്റുള്ളവർ ആ കോഡ് ഇവിടെ നൽകുക. ആരൊക്കെ വായിച്ചു എന്ന് എല്ലാവർക്കും കാണാം.</p>
        <div class="join-row"><input type="text" id="joinCode" maxlength="7" placeholder="കോഡ് (ഉദാ: K7PQ2M)" autocapitalize="characters" autocomplete="off"><button class="btn primary" data-plan-join>ചേരുക</button></div>
      </div>`;
    const rest = PLANS.filter((p) => !active.includes(p.id));
    if (rest.length) html += '<h3 class="sec-label">പദ്ധതികൾ</h3>' + rest.map((p) => `<div class="plan-pick">
        <div><strong>${esc(p.name)}</strong><small>${esc(p.desc)} · ${planDays(p.id).length} ദിവസം</small></div>
        <button class="btn sm" data-plan-start="${p.id}">തുടങ്ങുക</button></div>`).join('');
    html += reminderHtml();
    body.innerHTML = html;
  }
  function planCard(id) {
    const p = planById.get(id), st = planState(id);
    const n = st.done.size, total = st.days.length;
    const behind = st.next ? st.dueDay - st.next : 0;
    const part = new Set(st.s.part || []);
    const next = st.next;
    const g = st.s.group;
    return `<section class="plan-card" data-plan="${id}">
      <div class="plan-head"><strong>${esc(p.name)}</strong><button class="icon-btn sm" data-plan-stop="${id}" aria-label="പദ്ധതി നിർത്തുക" title="പദ്ധതി നിർത്തുക"><svg><use href="#i-x"/></svg></button></div>
      <div class="plan-bar"><i style="width:${pct(n, total)}%"></i></div>
      <div class="plan-meta">${n} / ${total} ദിവസം · ${pct(n, total)}%${next ? ` · ഇന്ന് ദിവസം ${st.dueDay}` : ''}${behind > 0 ? ` · <b>${behind} ദിവസം പിന്നിൽ</b>` : ''}</div>
      ${next ? `<div class="plan-today">
        <div class="lbl">ദിവസം ${next}${next === st.dueDay ? ' · ഇന്നത്തേത്' : ''}</div>
        <div class="plan-chs">${st.days[next - 1].map((k) => { const [b, c] = k.split('.'); return `<button class="chip${part.has(k) ? ' on' : ''}" data-open="${b}/${c}//">${part.has(k) ? '✓ ' : ''}${esc(A.bookName(b))} ${c}</button>`; }).join('')}</div>
        <button class="btn primary sm" data-plan-done="${id}/${next}"><svg><use href="#i-check"/></svg>ദിവസം ${next} വായിച്ചു</button>
      </div>` : '<div class="plan-today done">എല്ലാ ദിവസവും വായിച്ചു — അഭിനന്ദനങ്ങൾ! 🎉</div>'}
      <details class="plan-days"><summary>എല്ലാ ദിവസങ്ങളും</summary>
        <ol>${st.days.map((chs, i) => `<li class="${st.done.has(i + 1) ? 'done' : ''}${i + 1 === st.dueDay ? ' due' : ''}"><button class="day-chk" data-plan-toggle="${id}/${i + 1}" aria-label="ദിവസം ${i + 1}">${st.done.has(i + 1) ? '✓' : i + 1}</button><span>${esc(dayLabel(chs, true))}</span><small>${esc(fmtDay(addDays(st.s.start, i)))}</small></li>`).join('')}</ol>
      </details>
      <div class="plan-group">${g ? `<div class="grp" data-grp="${esc(g)}"><div class="grp-head"><svg><use href="#i-users"/></svg><b class="grp-name">ഗ്രൂപ്പ്</b><span class="grp-code">${esc(g)}</span></div><div class="grp-members"><span class="spin"></span></div>
          <div class="grp-actions"><button class="btn sm" data-grp-share="${id}">കോഡ് പങ്കിടുക</button><button class="btn sm ghost" data-grp-leave="${id}">ഗ്രൂപ്പ് വിടുക</button></div></div>`
        : `<button class="btn sm ghost" data-grp-create="${id}"><svg><use href="#i-users"/></svg>ഗ്രൂപ്പ് ഉണ്ടാക്കുക</button>`}</div>
    </section>`;
  }
  const fmtDay = (iso) => { const d = A.dayOf(iso); return `${d.getDate()} ${A.MONTH[d.getMonth()].slice(0, 3)}`; };

  function startPlan(id, start, group) {
    savePlan(id, { start: start || today(), done: [], part: [], group: group || null });
    A.Usage.track('plan', { a: 'start', id });
  }
  dlgPlans.addEventListener('click', async (e) => {
    const t = e.target;
    let el;
    if ((el = t.closest('[data-plan-start]'))) { startPlan(el.dataset.planStart); toast('പദ്ധതി തുടങ്ങി — ദിവസം 1'); renderPlans(); return; }
    if ((el = t.closest('[data-plan-stop]'))) {
      const id = el.dataset.planStop;
      if (!(await A.confirmBox('പദ്ധതി നിർത്തുക', `“${planById.get(id).name}” നിർത്തണോ? ഇതുവരെയുള്ള പുരോഗതി നീക്കം ചെയ്യും.`, 'നിർത്തുക'))) return;
      const g = user.plans[id] && user.plans[id].group;
      if (g && A.online()) Cloud.leaveGroup(g).catch(() => {});
      delete user.plans[id];
      A.saveUser();
      renderPlans();
      return;
    }
    if ((el = t.closest('[data-plan-done]'))) { const [id, d] = el.dataset.planDone.split('/'); setDayDone(id, +d, true); toast(`ദിവസം ${d} പൂർത്തിയായി ✓`); keepScroll(renderPlans); return; }
    if ((el = t.closest('[data-plan-toggle]'))) {
      const [id, d] = el.dataset.planToggle.split('/');
      setDayDone(id, +d, !(user.plans[id].done || []).includes(+d));
      keepScroll(() => { renderPlans(); const det = $(`[data-plan="${id}"] .plan-days`, dlgPlans); if (det) det.open = true; });
      return;
    }
    if (t.closest('[data-plan-join]')) { joinGroup($('#joinCode').value); return; }
    if ((el = t.closest('[data-grp-create]'))) { createGroup(el.dataset.grpCreate); return; }
    if ((el = t.closest('[data-grp-share]'))) { shareGroup(el.dataset.grpShare); return; }
    if ((el = t.closest('[data-grp-leave]'))) { leaveGroup(el.dataset.grpLeave); return; }
    if (t.closest('#optReminder')) toggleReminder(t.closest('#optReminder'));
  });
  const keepScroll = (fn) => { const b = $('#plansBody'), y = b.scrollTop; fn(); b.scrollTop = y; };

  // ---------- reading groups (Firestore groups/{code}; only with a login) ----------
  const CODE_ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), (x) => CODE_ABC[x % CODE_ABC.length]).join('');
  function needOnline() {
    if (!A.cloudMode) { toast('ഗ്രൂപ്പിന് ലോഗിൻ സംവിധാനം വേണം — ഈ പതിപ്പിൽ ലഭ്യമല്ല', 4000); return false; }
    if (!Cloud.user) { toast('ഗ്രൂപ്പ് വായനയ്ക്ക് ലോഗിൻ ചെയ്യണം'); A.openLogin('signin'); return false; }
    if (Cloud.blocked) { toast('നിങ്ങളുടെ അക്കൗണ്ട് തടഞ്ഞിരിക്കുന്നു', 4000); return false; }
    if (!A.online()) { toast('ബന്ധിപ്പിക്കുന്നു… അല്പം കഴിഞ്ഞ് ശ്രമിക്കുക'); return false; }
    return true;
  }
  async function createGroup(id) {
    if (!needOnline()) return;
    const name = (prompt('ഗ്രൂപ്പിന്റെ പേര് (ഉദാ: കുടുംബ വായന)', 'കുടുംബ വായന') || '').trim();
    if (!name) return;
    const code = newCode();
    try {
      await Cloud.createGroup(code, name, id, user.plans[id].start);
      savePlan(id, Object.assign({}, user.plans[id], { group: code }));
      groupCache.set(code, { name, owner: Cloud.user.uid });
      renderPlans(); refreshGroups();
      shareGroup(id);
    } catch (err) { A.cloudError(err); }
  }
  async function joinGroup(raw) {
    const code = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!/^[A-Z2-9]{6}$/.test(code)) { toast('6 അക്ഷരമുള്ള കോഡ് നൽകുക'); return; }
    if (!needOnline()) return;
    let g;
    try { g = await Cloud.getGroup(code); } catch (err) { A.cloudError(err); return; }
    if (!g || !planById.has(g.plan)) { toast('ഈ കോഡുള്ള ഗ്രൂപ്പ് കണ്ടില്ല'); return; }
    const mine = user.plans[g.plan];
    if (mine && mine.group === code) { toast('നിങ്ങൾ ഈ ഗ്രൂപ്പിൽ ഉണ്ട്'); return; }
    if (mine && !(await A.confirmBox('ഗ്രൂപ്പിൽ ചേരുക', `നിങ്ങൾ “${planById.get(g.plan).name}” ഇപ്പോൾ വായിക്കുന്നുണ്ട്. ഗ്രൂപ്പിന്റെ തുടക്കദിവസത്തിലേക്ക് (${fmtDay(g.start)}) മാറ്റാം; വായിച്ച ദിവസങ്ങൾ നിലനിൽക്കും.`, 'ചേരുക'))) return;
    if (mine) savePlan(g.plan, Object.assign({}, mine, { start: g.start, group: code }));
    else startPlan(g.plan, g.start, code);
    groupCache.set(code, g);
    toast(`“${g.name}” ഗ്രൂപ്പിൽ ചേർന്നു`);
    renderPlans(); refreshGroups();
  }
  function shareGroup(id) {
    const code = user.plans[id].group, g = groupCache.get(code) || {};
    const text = `Penuel ബൈബിൾ ആപ്പിൽ “${g.name || 'വായനാ'}” ഗ്രൂപ്പിൽ ചേരൂ — ${planById.get(id).name}.\nകോഡ്: ${code}\nhttps://penuel.pages.dev/?open=plans&join=${code}`;
    if (navigator.share) navigator.share({ text }).catch(() => {});
    else A.copyText(text).then((ok) => toast(ok ? 'ക്ഷണം പകർത്തി — WhatsApp-ൽ പേസ്റ്റ് ചെയ്യുക' : code, 4000));
  }
  async function leaveGroup(id) {
    const code = user.plans[id].group, g = groupCache.get(code) || {};
    const owner = Cloud.user && g.owner === Cloud.user.uid;
    if (!(await A.confirmBox('ഗ്രൂപ്പ് വിടുക', owner ? 'നിങ്ങൾ ഉണ്ടാക്കിയ ഗ്രൂപ്പാണിത്. ഗ്രൂപ്പ് എല്ലാവർക്കുമായി നീക്കം ചെയ്യും. നിങ്ങളുടെ പദ്ധതി തുടരും.' : 'ഈ ഗ്രൂപ്പ് വിടണോ? നിങ്ങളുടെ പദ്ധതി തുടരും.', owner ? 'നീക്കുക' : 'വിടുക'))) return;
    if (A.online()) (owner ? Cloud.deleteGroup(code) : Cloud.leaveGroup(code)).catch(A.cloudError);
    savePlan(id, Object.assign({}, user.plans[id], { group: null }));
    renderPlans();
  }
  const groupCache = new Map();
  const pushGroup = A.debounce((id) => {
    const s = user.plans[id];
    if (s && s.group && A.online()) Cloud.setGroupMember(s.group, s.done || []).catch((err) => console.warn('group', err));
  }, 1500);
  async function refreshGroups() {
    if (!A.online()) {
      $$('.grp-members', dlgPlans).forEach((el) => { el.innerHTML = '<small class="hint">ലോഗിൻ ചെയ്ത് ഓൺലൈനിൽ ആകുമ്പോൾ അംഗങ്ങളെ കാണാം</small>'; });
      return;
    }
    for (const id of activePlans()) {
      const code = user.plans[id].group;
      if (!code) continue;
      try {
        if (!groupCache.has(code) || !groupCache.get(code).plan) {
          const g = await Cloud.getGroup(code);
          if (!g) { savePlan(id, Object.assign({}, user.plans[id], { group: null })); toast('ഗ്രൂപ്പ് നീക്കം ചെയ്യപ്പെട്ടു'); renderPlans(); continue; }
          groupCache.set(code, g);
        }
        pushGroup(id);
        const members = await Cloud.listGroupMembers(code);
        const box = $(`[data-grp="${code}"]`, dlgPlans);
        if (!box) continue;
        const g = groupCache.get(code), due = planState(id).dueDay;
        $('.grp-name', box).textContent = g.name;
        members.sort((a, b) => (b.done || []).length - (a.done || []).length);
        $('.grp-members', box).innerHTML = members.map((m) => {
          const done = new Set(m.done || []);
          return `<div class="grp-m${done.has(due) ? ' ok' : ''}"><span class="av">${esc((m.name || '?')[0])}</span><span class="nm">${esc(m.name || '—')}${m.uid === (Cloud.user || {}).uid ? ' (ഞാൻ)' : ''}</span><span class="ct">${done.size} ദിവസം</span><span class="td">${done.has(due) ? '✓ ഇന്ന്' : ''}</span></div>`;
        }).join('') || '<small class="hint">ഇതുവരെ ആരുമില്ല</small>';
      } catch (err) { console.warn('group', err); }
    }
  }
  A.hooks.userdata.push(() => { if (dlgPlans.open) renderPlans(); });

  // ---------- daily reminder (sw.js, periodicsync: Android Chrome, installed app) ----------
  const VOTD_CACHE = 'ml-bible-votd';
  const reminderOn = () => !!LS.get('reminder', false) && typeof Notification !== 'undefined' && Notification.permission === 'granted';
  function reminderHtml() {
    return `<div class="reminder"><h3 class="sec-label">ഓർമ്മപ്പെടുത്തൽ</h3>
      <label class="set-row chk"><span>ദിവസവും രാവിലെ ഇന്നത്തെ വചനം<small class="hint">ഫോണിൽ Chrome വഴി ആപ്പ് ആയി ഇൻസ്റ്റാൾ ചെയ്താൽ (Android). സമയം ഫോൺ തീരുമാനിക്കും; iPhone-ൽ ലഭ്യമല്ല.</small></span><input type="checkbox" id="optReminder"${reminderOn() ? ' checked' : ''}></label></div>`;
  }
  async function toggleReminder(box) {
    const on = box.checked;
    const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.ready.catch(() => null) : null;
    if (!on) {
      LS.set('reminder', false);
      if (reg && reg.periodicSync) reg.periodicSync.unregister('daily-verse').catch(() => {});
      toast('ഓർമ്മപ്പെടുത്തൽ ഓഫാക്കി');
      return;
    }
    if (!reg || !reg.periodicSync || typeof Notification === 'undefined') {
      box.checked = false;
      toast('ഈ ബ്രൗസറിൽ ലഭ്യമല്ല — Android ഫോണിൽ Chrome വഴി ആപ്പ് ഇൻസ്റ്റാൾ ചെയ്ത് അതിൽ ഓണാക്കുക', 6000);
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') { box.checked = false; toast('നോട്ടിഫിക്കേഷൻ അനുമതി ലഭിച്ചില്ല', 4000); return; }
    try {
      const st = await navigator.permissions.query({ name: 'periodic-background-sync' }).catch(() => ({ state: 'granted' }));
      if (st.state !== 'granted') throw new Error('denied');
      await reg.periodicSync.register('daily-verse', { minInterval: 12 * 3600 * 1000 });
    } catch (err) {
      box.checked = false;
      toast('ഫോൺ ഇത് അനുവദിച്ചില്ല — ആപ്പ് ഹോം സ്ക്രീനിൽ ഇൻസ്റ്റാൾ ചെയ്ത് അതിൽ നിന്ന് തുറന്ന് വീണ്ടും ശ്രമിക്കുക', 6000);
      return;
    }
    LS.set('reminder', true);
    await writeVotd();
    toast('ഓർമ്മപ്പെടുത്തൽ ഓണാക്കി ✓');
  }
  // the next two weeks' verse of the day (and plan reading), for the service worker to show
  async function writeVotd() {
    if (!('caches' in window)) return;
    const days = {};
    for (let i = 0; i < 14; i++) {
      const d = addDays(today(), i);
      const day = A.LECT.find((x) => x.d === d);
      const w = day && A.lectWord(day.w);
      const plans = activePlans().map((id) => {
        const s = user.plans[id], n = daysBetween(s.start, d) + 1, ds = planDays(id);
        return n >= 1 && n <= ds.length ? `${planById.get(id).name}: ${dayLabel(ds[n - 1])}` : '';
      }).filter(Boolean);
      if (!w && !plans.length) continue;
      days[d] = { title: w ? `ഇന്നത്തെ വചനം · ${w.ref}` : 'ഇന്നത്തെ ബൈബിൾ വായന', body: [w ? w.text : '', ...plans].filter(Boolean).join('\n') };
    }
    const c = await caches.open(VOTD_CACHE);
    await c.put('./votd.json', new Response(JSON.stringify({ days }), { headers: { 'content-type': 'application/json' } }));
  }
  if (LS.get('reminder', false)) setTimeout(() => writeVotd().catch(() => {}), 3000);

  // ======================= listen: the chapter read aloud =======================
  const tts = { on: false, playing: false, b: null, c: null, vs: [], i: 0, token: 0, rate: LS.get('ttsRate', 1), wake: null, nav: false, queue: [] };
  const RATES = [0.75, 1, 1.25, 1.5];
  const synth = window.speechSynthesis;
  const mlVoice = () => (synth ? synth.getVoices().find((v) => /^ml/i.test(v.lang)) : null);
  if (synth && synth.addEventListener) synth.addEventListener('voiceschanged', () => {});
  // listening history (this device): where each chapter was left, newest first
  const hist = () => { const h = LS.get('ttsHist', []); return Array.isArray(h) ? h : []; };
  const histFor = (b, c) => hist().find((x) => x.b === b && x.c === c);
  function saveHist(b, c, v, done) {
    const h = hist().filter((x) => !(x.b === b && x.c === c));
    h.unshift({ b, c, v, t: Date.now(), done: !!done });
    LS.set('ttsHist', h.slice(0, 40));
  }
  // where to start in this chapter: the verse given, else where it was left (unless it was heard to the end)
  function resumeVerse(b, c) {
    const h = histFor(b, c);
    return h && !h.done ? h.v : null;
  }
  function startTts(fromVerse) {
    if (!synth) { toast('ഈ ബ്രൗസറിൽ ശബ്ദവായന ലഭ്യമല്ല'); return; }
    const items = chapterItems(cur.book, cur.chapter);
    if (!items) return;
    tts.b = cur.book; tts.c = cur.chapter;
    tts.vs = [...P.verseMap(items).keys()];
    if (fromVerse === undefined) {
      const v = resumeVerse(tts.b, tts.c);
      if (v && v !== tts.vs[0] && tts.vs.includes(v)) { fromVerse = v; toast(`${tts.c}:${v} മുതൽ തുടരുന്നു (ആദ്യം മുതൽ: ☰ → കേൾക്കുക)`, 3500); }
    }
    tts.i = Math.max(0, tts.vs.indexOf(fromVerse || tts.vs[0]));
    tts.hiddenAt = 0;
    $('#playerPlay').classList.remove('pulse');
    tts.on = true;
    document.body.classList.add('playing');
    $('#player').hidden = false;
    if (!mlVoice() && !LS.get('ttsHint', false)) {
      LS.set('ttsHint', true);
      toast('മലയാളം ശബ്ദം കേൾക്കുന്നില്ലെങ്കിൽ: ഫോണിന്റെ Settings → Text-to-speech → Google → Malayalam ഡൗൺലോഡ് ചെയ്യുക', 8000);
    }
    keepAwake();
    if (!LS.get('ttsLockHint', false)) {
      LS.set('ttsLockHint', true);
      toast('കേൾക്കുമ്പോൾ സ്ക്രീൻ ഓഫാകില്ല. ഫോൺ ലോക്ക് ചെയ്താൽ വായന നിൽക്കും; തുറക്കുമ്പോൾ അവിടെനിന്ന് തുടരും.', 7000);
    }
    A.Usage.track('listen', { b: tts.b, c: tts.c, v: tts.vs[tts.i] });
    speak();
  }
  // keep the screen on while listening; the browser drops the lock whenever the page is hidden
  function keepAwake() {
    if (!navigator.wakeLock || tts.wake || !tts.on || document.visibilityState !== 'visible') return;
    tts.wake = 'pending';
    navigator.wakeLock.request('screen').then((l) => {
      if (!tts.on) { l.release().catch(() => {}); tts.wake = null; return; }
      tts.wake = l;
      l.addEventListener('release', () => { if (tts.wake === l) tts.wake = null; });
    }).catch(() => { tts.wake = null; });
  }
  // a verse in pieces of at most ~160 letters: long utterances get cut off on some phones and in desktop Chrome
  function pieces(text) {
    const out = [];
    for (const s of text.match(/[^.!?।;:]+[.!?।;:]*["'”’)]*\s*|[.!?।;:]+\s*/g) || [text]) {
      if (s.length <= 180) { out.push(s); continue; }
      let part = '';
      for (const w of s.match(/\S+\s*/g) || [s]) {
        if (part && (part + w).length > 160) { out.push(part); part = ''; }
        part += w;
      }
      if (part) out.push(part);
    }
    // join short pieces so the voice does not stop after every word
    const joined = [];
    for (const p of out) {
      if (joined.length && (joined[joined.length - 1] + p).length <= 160) joined[joined.length - 1] += p;
      else joined.push(p);
    }
    return joined.filter((p) => p.trim());
  }
  // the rest of the chapter goes into the speech queue at once, so reading goes on even when the page's
  // scripts are slowed down (screen dimmed, other app on top); each verse marks itself when it starts
  function speak() {
    const items = chapterItems(tts.b, tts.c);
    const map = items && P.verseMap(items);
    const token = ++tts.token;
    synth.cancel();
    tts.queue = [];
    if (!map || !map.get(tts.vs[tts.i])) { stopTts(); return; }
    tts.playing = true;
    showSpeaking();
    const voice = mlVoice();
    for (let i = tts.i; i < tts.vs.length; i++) {
      const parts = pieces(map.get(tts.vs[i]) || '');
      parts.forEach((text, k) => {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'ml-IN';
        if (voice) u.voice = voice;
        u.rate = tts.rate;
        u.onstart = () => {
          if (token !== tts.token) return;
          tts.lastStart = Date.now();
          if (k !== 0) return;
          if (tts.i !== i) { tts.i = i; showSpeaking(); }
          saveHist(tts.b, tts.c, tts.vs[i]);
        };
        if (i === tts.vs.length - 1 && k === parts.length - 1) u.onend = () => { if (token === tts.token && tts.playing) chapterEnd(); };
        u.onerror = (e) => {
          // (errors while the phone is locked are the lock stopping the speech: handled on unlock)
          if (token !== tts.token || e.error === 'interrupted' || e.error === 'canceled' || document.visibilityState !== 'visible' || tts.hiddenAt) return;
          stopTts();
          toast('ശബ്ദവായന പരാജയപ്പെട്ടു' + (e.error ? ` (${e.error})` : '') + ' — മലയാളം ശബ്ദം ഇൻസ്റ്റാൾ ചെയ്തിട്ടുണ്ടോ എന്ന് നോക്കുക', 6000);
        };
        tts.queue.push(u); // held here: Chrome forgets the events of utterances nothing refers to
      });
    }
    // speaking straight after cancel() is dropped by some browsers
    setTimeout(() => { if (token === tts.token) tts.queue.forEach((u) => synth.speak(u)); }, 60);
  }
  function chapterEnd() {
    // the end of the chapter: on to the next one
    saveHist(tts.b, tts.c, tts.vs[tts.vs.length - 1], true);
    chapterFinished(tts.b, tts.c);
    const nb = A.neighbours().next;
    if (!nb || cur.book !== tts.b || cur.chapter !== tts.c) { stopTts(); return; }
    tts.nav = true;
    A.go(nb.b, nb.c);
    tts.nav = false;
    tts.b = nb.b; tts.c = nb.c;
    tts.vs = [...P.verseMap(chapterItems(nb.b, nb.c)).keys()];
    tts.i = 0;
    speak();
  }
  function showSpeaking() {
    $$('.v.speaking', A.reader).forEach((e) => e.classList.remove('speaking'));
    const v = tts.vs[tts.i];
    const els = $$(`.v[data-v="${v}"]`, A.reader);
    els.forEach((e) => e.classList.add('speaking'));
    if (els[0]) {
      const r = els[0].getBoundingClientRect();
      if (r.top < 70 || r.bottom > window.innerHeight - 120) window.scrollTo({ top: window.scrollY + r.top - window.innerHeight / 3, behavior: 'smooth' });
    }
    $('#playerRef').textContent = `${A.bookName(tts.b)} ${tts.c}:${v}`;
    $('#playerPlay use').setAttribute('href', tts.playing ? '#i-pause' : '#i-play');
    $('#playerPlay').setAttribute('aria-label', tts.playing ? 'നിർത്തുക' : 'തുടരുക');
    $('#playerRate').textContent = tts.rate + '×';
  }
  function pauseTts() { tts.playing = false; tts.token++; synth.cancel(); showSpeaking(); }
  function stopTts() {
    tts.on = false; tts.playing = false; tts.token++;
    if (synth) synth.cancel();
    $$('.v.speaking', A.reader).forEach((e) => e.classList.remove('speaking'));
    $('#player').hidden = true;
    document.body.classList.remove('playing');
    tts.queue = [];
    if (tts.wake && tts.wake !== 'pending') tts.wake.release().catch(() => {});
    tts.wake = null;
  }
  $('#player').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    b.classList.remove('pulse');
    if (b.id === 'playerPlay') { if (tts.playing) pauseTts(); else speak(); }
    else if (b.id === 'playerPrev') { tts.i = Math.max(0, tts.i - 1); speak(); }
    else if (b.id === 'playerNext') { if (tts.i < tts.vs.length - 1) { tts.i++; speak(); } }
    else if (b.id === 'playerRate') {
      tts.rate = RATES[(RATES.indexOf(tts.rate) + 1) % RATES.length];
      LS.set('ttsRate', tts.rate);
      if (tts.playing) speak(); else showSpeaking();
    } else if (b.id === 'playerStop') stopTts();
  });
  // back after the screen was locked or another app was on top: the phone has usually stopped the
  // speech by then, so go on from the verse that was being read
  // (Android keeps saying it is still speaking after the lock, so it is not asked: the queue is
  // always built again from that verse. If no word has started 2.5 s later, the browser wants a
  // tap first: the player waits paused, its ▶ pulsing.)
  document.addEventListener('visibilitychange', () => {
    if (!tts.on) return;
    if (document.visibilityState !== 'visible') { if (tts.playing) tts.hiddenAt = Date.now(); return; }
    keepAwake();
    const away = tts.hiddenAt ? Date.now() - tts.hiddenAt : 0;
    tts.hiddenAt = 0;
    if (!tts.playing || !away) return;
    const t = Date.now();
    speak();
    setTimeout(() => {
      if (!tts.on || !tts.playing || (tts.lastStart || 0) >= t) return;
      pauseTts();
      $('#playerPlay').classList.add('pulse');
      toast('തുടരാൻ ▶ അമർത്തുക', 4000);
    }, 2500);
  });
  // the chapter is drawn again: keep the verse marked, or stop if the reader went elsewhere
  A.hooks.render.push(() => {
    if (tts.on && !tts.nav && (cur.book !== tts.b || cur.chapter !== tts.c)) stopTts();
    else if (tts.on) showSpeaking();
    // ▶ കേൾക്കുക under the chapter title (തുടരുക 3:8 when it was left part way)
    const title = $('.ch-title', A.reader);
    if (title && synth && !$('.listen-btn', title)) {
      const v = resumeVerse(cur.book, cur.chapter);
      const label = v && v !== 1 ? `തുടരുക ${cur.chapter}:${v}` : 'കേൾക്കുക';
      title.insertAdjacentHTML('beforeend', `<button class="listen-btn" data-listen><svg><use href="#i-play"/></svg>${label}</button>`);
    }
  });
  A.reader.addEventListener('click', (e) => {
    if (!e.target.closest('[data-listen]')) return;
    e.stopPropagation();
    if (tts.on && tts.b === cur.book && tts.c === cur.chapter) stopTts(); else startTts();
  }, true);

  // ☰ → കേൾക്കുക: this chapter (go on / from the start) and the chapters heard before
  const dlgListen = listDialog('dlgListen', () => renderListen());
  function openListen() { A.openDialog(dlgListen); renderListen(); }
  function ago(t) {
    const d = Math.floor((Date.now() - t) / 864e5);
    if (d <= 0) return 'ഇന്ന്';
    if (d === 1) return 'ഇന്നലെ';
    return d < 30 ? `${d} ദിവസം മുമ്പ്` : new Date(t).toLocaleDateString('ml-IN');
  }
  function renderListen() {
    const h = hist();
    let html = '';
    if (cur.book) {
      const v = resumeVerse(cur.book, cur.chapter);
      html += `<div class="listen-here"><div class="r-ref">${esc(A.bookName(cur.book))} ${cur.chapter}</div><div class="listen-btns">
        ${v && v !== 1 ? `<button class="btn primary" data-listen-from="${v}"><svg><use href="#i-play"/></svg>${cur.chapter}:${v} മുതൽ തുടരുക</button>` : ''}
        <button class="btn${v && v !== 1 ? '' : ' primary'}" data-listen-from="1"><svg><use href="#i-play"/></svg>ആദ്യം മുതൽ</button></div></div>`;
    }
    html += h.length
      ? `<h3 class="sec-head">കേട്ടവ</h3>` + h.map((x) => `<button class="result listen-row" data-listen-hist="${esc(x.b)}/${x.c}/${x.done ? 1 : x.v}">
          <div class="r-ref">${esc(A.bookName(x.b))} ${x.c}:${x.v} ${x.done ? '<span class="done-tick">✓ കേട്ടുതീർത്തു</span>' : ''}</div>
          <div class="r-text">${ago(x.t)} · ${x.done ? 'വീണ്ടും കേൾക്കുക' : 'ഇവിടെനിന്ന് തുടരുക'}</div></button>`).join('') +
        '<button class="btn sm listen-clear" data-listen-clear>പട്ടിക മായ്ക്കുക</button>'
      : '<div class="empty-state"><svg><use href="#i-headphones"/></svg><p>ഇതുവരെ ഒന്നും കേട്ടിട്ടില്ല.</p></div>';
    $('#listenBody').innerHTML = html;
  }
  dlgListen.addEventListener('click', async (e) => {
    const from = e.target.closest('[data-listen-from]');
    if (from) { dlgListen.close(); startTts(+from.dataset.listenFrom); return; }
    const row = e.target.closest('[data-listen-hist]');
    if (row) {
      const [b, c, v] = row.dataset.listenHist.split('/');
      A.openFromList(dlgListen, b, +c, { verse: +v });
      setTimeout(() => { if (cur.book === b && cur.chapter === +c) startTts(+v); }, 50);
      return;
    }
    if (e.target.closest('[data-listen-clear]') && await A.confirmBox('കേട്ടവയുടെ പട്ടിക മായ്ക്കട്ടെ?')) { LS.set('ttsHist', []); renderListen(); }
  });

  // ======================= the verse bar: കൂടുതൽ =======================
  const bar = $('#actionbar');
  const PARALLELS = window.PARALLELS || [];
  const NAMES = window.BIBLE_NAMES || [];
  A.hooks.selection.push(() => {
    const vs = [...selection];
    $('[data-act="parallel"]', bar).hidden = !parallelsFor(cur.book, cur.chapter, vs).length;
    $('[data-act="names"]', bar).hidden = !namesIn(cur.book, cur.chapter, vs).length;
    $('[data-act="report"]', bar).hidden = !A.cloudMode;
  });
  bar.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn || btn.disabled) return;
    const act = btn.dataset.act;
    if (act === 'more') { bar.classList.toggle('more-open'); return; }
    const vs = [...selection].sort((a, b) => a - b);
    if (!vs.length) return;
    if (act === 'listen') { A.clearSelection(); startTts(vs[0]); }
    else if (act === 'memorize') addMemory(cur.book, cur.chapter, vs);
    else if (act === 'parallel') { const list = parallelsFor(cur.book, cur.chapter, vs); A.clearSelection(); openParallel(list); }
    else if (act === 'names') { const list = namesIn(cur.book, cur.chapter, vs); A.clearSelection(); openNames(list); }
    else if (act === 'report') openReport();
  });

  // ======================= learn by heart =======================
  // user.mem[BOOK.c.v] = { vs: [verses], lvl: 0–4, t }
  function addMemory(b, c, vs) {
    const k = A.vkey(b, c, vs[0]);
    if (user.mem[k]) { toast('ഇത് മനഃപാഠ പട്ടികയിൽ ഉണ്ട്'); return; }
    user.mem[k] = { vs, lvl: 0, t: Date.now() };
    A.saveUser();
    A.clearSelection();
    toast('മനഃപാഠ പട്ടികയിൽ ചേർത്തു — ☰ → മനഃപാഠം', 3500);
  }
  const LEVELS = ['മുഴുവൻ കാണുക', 'കുറച്ച് മറയ്ക്കുക', 'പകുതി മറയ്ക്കുക', 'ആദ്യാക്ഷരം മാത്രം', 'എല്ലാം മറയ്ക്കുക'];
  const dlgMem = listDialog('dlgMemory', (view) => (view && view.startsWith('p:') ? renderPractice(view.slice(2)) : renderMemList()));
  const mem = { key: null, seed: 1 };
  function openMemory() { A.openDialog(dlgMem); renderMemList(); }
  const memText = (k) => { const r = A.splitKey(k), m = user.mem[k]; const it = chapterItems(r.b, r.c); const vm = it ? P.verseMap(it) : new Map(); return m.vs.map((v) => vm.get(v) || '').join(' ').trim(); };
  function renderMemList() {
    dlgMem.dataset.view = '';
    mem.key = null;
    const rows = Object.entries(user.mem).sort((a, b) => (b[1].t || 0) - (a[1].t || 0));
    $('#memBody').innerHTML = rows.length ? `<p class="hint mem-intro">ഓരോ വാക്യവും പടിപടിയായി: വായിക്കുക → ചില വാക്കുകൾ മറച്ച് ഓർത്തുപറയുക → ആദ്യാക്ഷരം മാത്രം → ഒന്നും നോക്കാതെ. മറച്ച വാക്കിൽ തൊട്ടാൽ അത് കാണാം.</p>` +
      rows.map(([k, m]) => { const r = A.splitKey(k); return `<div class="lib-item"><button class="result" data-mem="${esc(k)}">
        <div class="r-ref">${esc(A.refText(r.b, r.c, m.vs))} <span class="mem-dots">${[1, 2, 3, 4].map((x) => `<i class="${m.lvl >= x ? 'on' : ''}"></i>`).join('')}</span></div>
        <div class="r-text">${esc(memText(k))}</div></button>
        <button class="icon-btn sm" data-mem-del="${esc(k)}" aria-label="നീക്കുക"><svg><use href="#i-trash"/></svg></button></div>`; }).join('')
      : '<div class="empty-state"><svg><use href="#i-brain"/></svg><p>ഒന്നുമില്ല. വാക്യത്തിൽ തൊടുക → കൂടുതൽ → മനഃപാഠം.</p></div>';
  }
  // which words to hide: a fixed pseudo-random pick per verse and round, so it doesn't jump around
  const hideWord = (i, lvl, seed) => {
    if (lvl >= 3) return true;
    if (!lvl) return false;
    const h = Math.abs(Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453) % 1;
    return h < (lvl === 1 ? 0.3 : 0.55);
  };
  const graphemes = (w) => (window.Intl && Intl.Segmenter ? [...new Intl.Segmenter('ml', { granularity: 'grapheme' }).segment(w)].map((s) => s.segment) : [...w]);
  function renderPractice(k) {
    const m = user.mem[k];
    if (!m) { renderMemList(); return; }
    mem.key = k;
    dlgMem.dataset.view = 'p:' + k;
    const r = A.splitKey(k);
    const lvl = m.lvl || 0;
    const words = memText(k).split(/\s+/).filter(Boolean);
    const html = words.map((w, i) => {
      if (!hideWord(i, lvl, mem.seed)) return `<span class="mw">${esc(w)}</span>`;
      const punct = (w.match(/[.,;:!?”’"']+$/) || [''])[0];
      const core = punct ? w.slice(0, -punct.length) : w;
      const shown = lvl === 3 ? graphemes(core)[0] + '…' : '';
      return `<span class="mw hid${shown ? ' first' : ''}" data-w="${esc(w)}" style="--n:${Math.max(2, graphemes(core).length)}">${esc(shown)}</span>${esc(punct)}`;
    }).join(' ');
    $('#memBody').innerHTML = `<div class="mem-card">
        <div class="r-ref">${esc(A.refText(r.b, r.c, m.vs))}</div>
        <div class="mem-text">${html}</div>
      </div>
      <div class="seg mem-levels">${LEVELS.map((l, i) => `<button data-mem-lvl="${i}" class="${i === lvl ? 'on' : ''}">${l}</button>`).join('')}</div>
      <div class="mem-actions">
        <button class="btn" data-mem-reveal>എല്ലാം കാണിക്കുക</button>
        <button class="btn" data-mem-shuffle>വേറെ വാക്കുകൾ</button>
        ${lvl < 4 ? '<button class="btn primary" data-mem-up>ഓർമ്മയുണ്ട് — അടുത്ത ഘട്ടം</button>' : '<span class="mem-done">✓ മനഃപാഠമായി!</span>'}
      </div>`;
  }
  function setMemLevel(k, lvl) {
    user.mem[k] = Object.assign({}, user.mem[k], { lvl, t: Date.now() });
    A.saveUser();
  }
  dlgMem.addEventListener('click', (e) => {
    const t = e.target;
    let el;
    if ((el = t.closest('[data-mem]'))) { renderPractice(el.dataset.mem); stepTo(dlgMem, ''); return; }
    if ((el = t.closest('[data-mem-del]'))) { delete user.mem[el.dataset.memDel]; A.saveUser(); renderMemList(); return; }
    if ((el = t.closest('.mw.hid'))) { el.textContent = el.dataset.w; el.classList.add('shown'); return; }
    if ((el = t.closest('[data-mem-lvl]'))) { setMemLevel(mem.key, +el.dataset.memLvl); renderPractice(mem.key); return; }
    if (t.closest('[data-mem-reveal]')) { $$('.mw.hid', dlgMem).forEach((w) => { w.textContent = w.dataset.w; w.classList.add('shown'); }); return; }
    if (t.closest('[data-mem-shuffle]')) { mem.seed++; renderPractice(mem.key); return; }
    if (t.closest('[data-mem-up]')) {
      const lvl = Math.min(4, (user.mem[mem.key].lvl || 0) + 1);
      setMemLevel(mem.key, lvl); mem.seed++;
      if (lvl === 4) markDay();
      renderPractice(mem.key);
      toast(lvl === 4 ? 'നന്നായി! ഇനി ഒന്നും നോക്കാതെ പറയുക' : LEVELS[lvl]);
    }
  });

  // ======================= rosary + Way of the Cross =======================
  let PR = window.PRAYERS;   // with the online edits (applyContent, below)
  const dlgPr = listDialog('dlgPrayers', (view) => renderPrayers(view || 'rosary'));
  const pr = { tab: 'rosary', set: null, beads: {} };
  function openPrayers(tab) { A.openDialog(dlgPr); pr.set = null; pr.beads = {}; renderPrayers(tab || 'rosary'); }
  function renderPrayers(tab) {
    pr.tab = tab;
    dlgPr.dataset.view = tab;
    $$('#dlgPrayers [data-pr-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.prTab === tab)));
    const body = $('#prayersBody');
    if (!PR) { body.innerHTML = ''; return; }
    if (tab === 'rosary') {
      const todaySet = PR.rosary.days[new Date().getDay()];
      const setId = pr.set || todaySet;
      const set = PR.rosary.sets.find((s) => s.id === setId);
      body.innerHTML = `<div class="pr-sets">${PR.rosary.sets.map((s) => `<button class="chip${s.id === setId ? ' on' : ''}" data-pr-set="${s.id}">${esc(s.name)}${s.id === todaySet ? ' · ഇന്ന്' : ''}</button>`).join('')}</div>
        <p class="hint">${esc(set.when)} · ഓരോ രഹസ്യത്തിനും: വചനം വായിക്കുക, ഒരു സ്വർഗ്ഗസ്ഥനായ പിതാവേ, പത്ത് നന്മ നിറഞ്ഞ മറിയമേ, ഒരു ത്രിത്വസ്തുതി. മണികളിൽ തൊട്ട് എണ്ണാം.</p>
        <details class="pr-prayers"><summary>പ്രാർത്ഥനകൾ</summary>${PR.rosary.prayers.map(([t, x], i) => `<h4>${esc(t)}${editBtn(`pr-${i}`)}</h4><p>${esc(x)}</p>`).join('')}<p class="hint">വാക്കുകൾ ഇടവകയനുസരിച്ച് അല്പം വ്യത്യാസപ്പെട്ടേക്കാം.</p></details>
        ${set.items.map(([title, ref], i) => mysteryCard(`${i + 1}-ാം രഹസ്യം`, title, ref, `${setId}${i}`, `set-${setId}-${i}`)).join('')}`;
    } else {
      body.innerHTML = `<p class="hint">വിശുദ്ധഗ്രന്ഥത്തിൽ നിന്നുള്ള കുരിശിന്റെ വഴി (വി. ജോൺ പോൾ രണ്ടാമൻ, 1991). ഓരോ സ്ഥലത്തിലും:</p>
        <blockquote class="quote">${esc(PR.stations.response)}${editBtn('resp')}</blockquote>
        ${PR.stations.items.map(([title, ref], i) => mysteryCard(`${i + 1}-ാം സ്ഥലം`, title, ref, null, `st-${i}`)).join('')}`;
    }
    body.scrollTop = 0;
  }
  function mysteryCard(num, title, ref, beadKey, editKey) {
    const r = parseRef(ref);
    const n = beadKey ? pr.beads[beadKey] || 0 : 0;
    return `<section class="pr-card${beadKey && n >= 10 ? ' done' : ''}">
      <div class="lbl">${esc(num)}</div><h4>${esc(title)}</h4>
      <div class="pr-ref">${esc(refLabel(r))}</div>
      <div class="lect-text">${passageHtml(r)}</div>
      ${beadKey ? `<div class="beads" data-beads="${beadKey}" role="button" aria-label="നന്മ നിറഞ്ഞ മറിയമേ എണ്ണുക">${Array.from({ length: 10 }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}<span>${n} / 10</span></div>` : ''}
      <div class="lect-actions"><button class="btn sm" data-open="${goData(r)}"><svg><use href="#i-book"/></svg>ബൈബിളിൽ തുറക്കുക</button>${editBtn(editKey, true)}</div>
    </section>`;
  }
  dlgPr.addEventListener('click', (e) => {
    let el;
    if ((el = e.target.closest('[data-pr-tab]'))) { renderPrayers(el.dataset.prTab); return; }
    if ((el = e.target.closest('[data-pr-set]'))) { pr.set = el.dataset.prSet; renderPrayers('rosary'); return; }
    if ((el = e.target.closest('[data-beads]'))) {
      const k = el.dataset.beads;
      pr.beads[k] = ((pr.beads[k] || 0) + 1) % 11;
      const n = pr.beads[k];
      $$('i', el).forEach((b, i) => b.classList.toggle('on', i < n));
      $('span', el).textContent = `${n} / 10`;
      el.closest('.pr-card').classList.toggle('done', n >= 10);
      if (navigator.vibrate) navigator.vibrate(n >= 10 ? [30, 60, 30] : 15);
      if (n >= 10) { const next = el.closest('.pr-card').nextElementSibling; if (next) setTimeout(() => next.scrollIntoView({ behavior: 'smooth', block: 'start' }), 400); }
    }
  });

  // ======================= Lectio Divina (from the day's gospel) =======================
  const STEPS = [
    ['വായന (Lectio)', 'വചനം സാവധാനം, രണ്ടുപ്രാവശ്യം വായിക്കുക. ഏത് വാക്ക് / വാക്യമാണ് ഹൃദയത്തിൽ തൊട്ടത്?'],
    ['ധ്യാനം (Meditatio)', 'ഈ വചനം ഇന്ന് എന്റെ ജീവിതത്തോട് എന്താണ് പറയുന്നത്?'],
    ['പ്രാർത്ഥന (Oratio)', 'ഈ വചനത്തിന്റെ വെളിച്ചത്തിൽ ദൈവത്തോട് സംസാരിക്കുക — നന്ദി, അപേക്ഷ, പശ്ചാത്താപം.'],
    ['ധ്യാനലയം (Contemplatio)', 'കുറച്ചുനേരം നിശബ്ദമായി ദൈവസാന്നിധ്യത്തിൽ ഇരിക്കുക.'],
    ['പ്രവൃത്തി (Actio)', 'ഇന്ന് ഈ വചനം ജീവിക്കാൻ ഒരു ചെറിയ തീരുമാനം.'],
  ];
  const dlgLectio = $('#dlgLectio');
  const lectio = { r: null, day: null, timer: null };
  $('#dlgReadings').addEventListener('click', (e) => {
    const b = e.target.closest('[data-lectio]');
    if (!b) return;
    const day = A.lectDay;
    const rd = day && day.r[+b.dataset.lectio];
    if (!rd) return;
    const [c, v, z] = A.lectSegments(rd[2])[0];
    lectio.r = { b: rd[1], c, v, c2: c, v2: z, full: rd[2] };
    lectio.day = day.d;
    A.openDialog(dlgLectio);
    renderLectio();
  });
  function renderLectio() {
    const r = lectio.r;
    const draft = LS.get('lectio', {});
    const mine = draft.d === lectio.day && draft.ref === r.full ? draft.a || [] : [];
    $('#lectioBody').innerHTML = `<div class="lect-reading gospel"><div class="lbl">സുവിശേഷം · ${esc(A.dayText(A.dayOf(lectio.day)))}</div>
        <h4>${esc(A.bookName(r.b))} ${esc(r.full)}</h4><div class="lect-text">${A.lectText(r.b, r.full).html}</div></div>
      ${STEPS.map(([t, q], i) => `<section class="lectio-step"><div class="lbl"><b>${i + 1}</b>${esc(t)}</div><p>${esc(q)}</p>
        ${i === 3 ? `<div class="lectio-timer"><button class="chip" data-lt="2">2 മിനിറ്റ്</button><button class="chip" data-lt="5">5 മിനിറ്റ്</button><button class="chip" data-lt="10">10 മിനിറ്റ്</button><span id="ltOut"></span></div>` : ''}
        <textarea rows="3" data-step="${i}" placeholder="എഴുതാം (ആവശ്യമെങ്കിൽ)">${esc(mine[i] || '')}</textarea></section>`).join('')}
      <button class="btn primary lect-done" data-lectio-save><svg><use href="#i-check"/></svg>കുറിപ്പായി സേവ് ചെയ്യുക</button>
      <p class="lect-note">സേവ് ചെയ്താൽ ഈ സുവിശേഷഭാഗത്തിന്റെ കുറിപ്പായി ☰ → കുറിപ്പുകളിൽ കാണാം.</p>`;
  }
  dlgLectio.addEventListener('input', A.debounce(() => {
    LS.set('lectio', { d: lectio.day, ref: lectio.r.full, a: $$('textarea[data-step]', dlgLectio).map((t) => t.value) });
  }, 500));
  dlgLectio.addEventListener('click', (e) => {
    const t = e.target.closest('[data-lt]');
    if (t) {
      clearInterval(lectio.timer);
      let left = +t.dataset.lt * 60;
      const out = $('#ltOut');
      const tick = () => {
        out.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
        if (left-- <= 0) { clearInterval(lectio.timer); out.textContent = '✓'; if (navigator.vibrate) navigator.vibrate([200, 100, 200]); }
      };
      tick();
      lectio.timer = setInterval(tick, 1000);
      return;
    }
    if (!e.target.closest('[data-lectio-save]')) return;
    const answers = $$('textarea[data-step]', dlgLectio).map((x) => x.value.trim());
    if (!answers.some(Boolean)) { toast('ഒന്നും എഴുതിയിട്ടില്ല'); return; }
    const r = lectio.r;
    const text = `ലെക്സിയോ ദിവീന · ${A.dayText(A.dayOf(lectio.day))}\n` + answers.map((a, i) => (a ? `${STEPS[i][0]}: ${a}` : '')).filter(Boolean).join('\n');
    const k = A.vkey(r.b, r.c, r.v);
    const old = user.notes[k];
    const vs = []; for (let v = r.v; v <= r.v2; v++) vs.push(v);
    user.notes[k] = { text: old ? old.text + '\n\n' + text : text, vs: old ? old.vs : vs, t: Date.now() };
    A.saveUser();
    LS.set('lectio', {});
    markDay();
    clearInterval(lectio.timer);
    dlgLectio.close();
    toast('കുറിപ്പായി സേവ് ചെയ്തു ✓');
  });
  dlgLectio.addEventListener('close', () => clearInterval(lectio.timer));

  // ======================= gospel parallels =======================
  const GOSPELS = ['MAT', 'MRK', 'LUK', 'JHN'];
  let parIndex = null;
  function parallelsFor(b, c, vs) {
    if (!GOSPELS.includes(b) || !PARALLELS.length) return [];
    if (!parIndex) {
      parIndex = new Map();
      PARALLELS.forEach((p, i) => GOSPELS.forEach((g) => {
        const r = p[g] && parseRef(`${g} ${p[g]}`);
        if (!r) return;
        for (let ch = r.c; ch <= r.c2; ch++) {
          const a = ch === r.c ? r.v : 1, z = ch === r.c2 ? r.v2 : 200;
          for (let v = a; v <= z; v++) { const k = `${g}.${ch}.${v}`; if (!parIndex.has(k)) parIndex.set(k, []); parIndex.get(k).push(i); }
        }
      }));
    }
    return [...new Set(vs.flatMap((v) => parIndex.get(`${b}.${c}.${v}`) || []))];
  }
  const dlgPar = listDialog('dlgParallel', (view) => (view && view !== 'list' ? renderParallel(view.split(',').map(Number)) : renderParList()));
  function openParallel(list) { A.openDialog(dlgPar); if (list && list.length) renderParallel(list); else renderParList(); }
  function renderParList(q) {
    dlgPar.dataset.view = 'list';
    $('#parTitle').textContent = 'സുവിശേഷ സമാന്തരങ്ങൾ';
    const f = (q || '').trim();
    const rows = PARALLELS.map((p, i) => [p, i]).filter(([p]) => !f || p.t.includes(f));
    $('#parBody').innerHTML = `<input type="search" class="list-filter" id="parFilter" placeholder="തിരയുക (ഉദാ: അപ്പം)" value="${esc(f)}">
      <p class="hint">ഒരേ സംഭവം / പ്രബോധനം ഒന്നിലധികം സുവിശേഷങ്ങളിൽ — ${PARALLELS.length} ഭാഗങ്ങൾ. തൊട്ടാൽ അടുത്തടുത്ത് വായിക്കാം.</p>` +
      (A.can('edit') ? '<button class="btn sm add-item" data-edit-new="parallels"><svg><use href="#i-edit"/></svg>പുതിയത് ചേർക്കുക</button>' : '') +
      rows.map(([p, i]) => `<button class="result" data-par="${i}"><div class="r-ref">${esc(p.t)}</div><div class="par-refs">${GOSPELS.filter((g) => p[g]).map((g) => `<span>${esc(shortName(g))} ${esc(p[g])}</span>`).join('')}</div></button>`).join('');
  }
  function renderParallel(list) {
    const i = list[0];
    const p = PARALLELS[i];
    if (!p) { renderParList(); return; }
    dlgPar.dataset.view = list.join(',');
    $('#parTitle').textContent = p.t;
    const gs = GOSPELS.filter((g) => p[g]);
    $('#parBody').innerHTML = (list.length > 1 ? `<div class="pr-sets">${list.map((j) => `<button class="chip${j === i ? ' on' : ''}" data-par-pick="${list.join(',')}|${j}">${esc(PARALLELS[j].t)}</button>`).join('')}</div>` : '') +
      (A.can('edit') ? `<div class="edit-row">${editBtn('par:' + i, true)}</div>` : '') +
      `<div class="par-cols" style="--n:${gs.length}">${gs.map((g) => { const r = parseRef(`${g} ${p[g]}`); return `<section class="par-col">
        <h4>${esc(A.bookName(g))} <small>${esc(p[g])}</small></h4>
        <div class="lect-text">${passageHtml(r)}</div>
        <button class="btn sm" data-open="${goData(r)}"><svg><use href="#i-book"/></svg>തുറക്കുക</button></section>`; }).join('')}</div>`;
    $('#parBody').scrollTop = 0;
  }
  dlgPar.addEventListener('click', (e) => {
    let el;
    if ((el = e.target.closest('[data-par]'))) { renderParallel([+el.dataset.par]); stepTo(dlgPar, 'list'); return; }
    if ((el = e.target.closest('[data-par-pick]'))) {
      const [all, j] = el.dataset.parPick.split('|');
      const list = all.split(',').map(Number);
      renderParallel([+j, ...list.filter((x) => x !== +j)]);
    }
  });
  dlgPar.addEventListener('input', (e) => {
    if (e.target.id !== 'parFilter') return;
    const v = e.target.value;
    renderParList(v);
    const inp = $('#parFilter'); inp.focus(); inp.setSelectionRange(v.length, v.length);
  });

  // ======================= people and places =======================
  function namesIn(b, c, vs) {
    if (!NAMES.length) return [];
    const it = chapterItems(b, c);
    if (!it) return [];
    const vm = P.verseMap(it);
    const text = vs.map((v) => vm.get(v) || '').join(' ');
    // n, other spellings (a) and the stems before case endings (s: ദാവീദ for ദാവീദിന്റെ), see js/names.js
    return NAMES.map((n, i) => [n, i]).filter(([n]) => [n.n, ...(n.a || []), ...(n.s || [])].some((x) => text.includes(x))).map(([, i]) => i);
  }
  const dlgNames = listDialog('dlgNames', (view) => {
    if (view && view.startsWith('c:')) renderNameChoice(view.slice(2).split(',').map(Number));
    else if (view && /^\d/.test(view)) renderName(+view.split(',')[0], view.split(',').slice(1).filter(Boolean).map(Number));
    else renderNameList(view || 'all');
  });
  function openNames(list) {
    A.openDialog(dlgNames);
    if (list && list.length === 1) renderName(list[0], []);
    else if (list && list.length) renderNameChoice(list);
    else renderNameList('all');
  }
  function renderNameChoice(list) {
    dlgNames.dataset.view = 'c:' + list.join(',');
    $('#namesTitle').textContent = 'ഈ വാക്യങ്ങളിലെ പേരുകൾ';
    $('#namesBody').innerHTML = list.map((i) => nameRow(i, list)).join('');
  }
  const nameRow = (i, list) => { const n = NAMES[i]; return `<button class="result" data-name="${i}" data-from="${(list || []).join(',')}"><div class="r-ref">${esc(n.n)} <span class="kind k-${n.k}">${n.k === 'p' ? 'വ്യക്തി' : 'സ്ഥലം'}</span></div><div class="name-d">${esc(n.d)}</div></button>`; };
  function renderNameList(kind, q) {
    dlgNames.dataset.view = kind;
    $('#namesTitle').textContent = 'വ്യക്തികളും സ്ഥലങ്ങളും';
    const f = (q || '').trim();
    const rows = NAMES.map((n, i) => [n, i]).filter(([n]) => (kind === 'all' || n.k === kind) && (!f || n.n.includes(f) || (n.a || []).some((a) => a.includes(f))))
      .sort((a, b) => a[0].n.localeCompare(b[0].n, 'ml'));
    $('#namesBody').innerHTML = `<div class="seg name-kinds">${[['all', 'എല്ലാം'], ['p', 'വ്യക്തികൾ'], ['l', 'സ്ഥലങ്ങൾ']].map(([k, l]) => `<button data-kind="${k}" class="${k === kind ? 'on' : ''}">${l}</button>`).join('')}</div>
      <input type="search" class="list-filter" id="nameFilter" placeholder="പേര് തിരയുക" value="${esc(f)}">` +
      (A.can('edit') ? '<button class="btn sm add-item" data-edit-new="names"><svg><use href="#i-edit"/></svg>പുതിയ പേര് ചേർക്കുക</button>' : '') +
      rows.map(([, i]) => nameRow(i)).join('');
  }
  function renderName(i, from) {
    const n = NAMES[i];
    if (!n) { renderNameList('all'); return; }
    dlgNames.dataset.view = [i, ...(from || [])].join(',');
    $('#namesTitle').textContent = n.n;
    $('#namesBody').innerHTML = `<div class="name-card"><span class="kind k-${n.k}">${n.k === 'p' ? 'വ്യക്തി' : 'സ്ഥലം'}</span>
        <h3>${esc(n.n)}</h3>${(n.a || []).length ? `<div class="hint">മറ്റു പേരുകൾ: ${esc(n.a.join(', '))}</div>` : ''}
        <p>${esc(n.d)}</p>
        <div class="lect-actions"><button class="btn sm" data-name-search="${esc(n.n)}"><svg><use href="#i-search"/></svg>ഈ പേര് ബൈബിളിൽ തിരയുക</button>${editBtn('name:' + i, true)}</div></div>
      <h3 class="sec-label">പ്രധാന ഭാഗങ്ങൾ</h3>` +
      (n.r || []).map((s) => { const r = parseRef(s); if (!r) return ''; const it = chapterItems(r.b, r.c); const vm = it ? P.verseMap(it) : new Map(); const t = []; for (let v = r.v; v <= (r.c2 === r.c ? r.v2 : r.v); v++) if (vm.has(v)) t.push(vm.get(v)); return `<button class="result" data-open="${goData(r)}"><div class="r-ref">${esc(refLabel(r))}</div><div class="r-text">${esc(t.join(' ').slice(0, 300))}${t.join(' ').length > 300 ? '…' : ''}</div></button>`; }).join('');
    $('#namesBody').scrollTop = 0;
  }
  dlgNames.addEventListener('click', (e) => {
    let el;
    if ((el = e.target.closest('[data-kind]'))) { renderNameList(el.dataset.kind); return; }
    if ((el = e.target.closest('[data-name]'))) {
      const back = dlgNames.dataset.view || 'all', from = el.dataset.from ? el.dataset.from.split(',').map(Number) : [];
      renderName(+el.dataset.name, from);
      stepTo(dlgNames, /^\d/.test(back) ? 'all' : back);
      return;
    }
    if ((el = e.target.closest('[data-name-search]'))) { const q = el.dataset.nameSearch; A.leaveList(dlgNames, () => A.openSearchFor(q)); }   // Back from the search returns to this page
  });
  dlgNames.addEventListener('input', (e) => {
    if (e.target.id !== 'nameFilter') return;
    const v = e.target.value;
    renderNameList(dlgNames.dataset.view || 'all', v);
    const inp = $('#nameFilter'); inp.focus(); inp.setSelectionRange(v.length, v.length);
  });

  // ======================= report a mistake =======================
  let reportCtx = null;
  function openReport() {
    if (!A.cloudMode) { toast('ഈ പതിപ്പിൽ ലഭ്യമല്ല'); return; }
    if (!Cloud.user) { toast('തെറ്റ് അറിയിക്കാൻ ലോഗിൻ ചെയ്യണം'); A.openLogin('signin'); return; }
    if (Cloud.blocked) { toast('നിങ്ങളുടെ അക്കൗണ്ട് തടഞ്ഞിരിക്കുന്നു', 4000); return; }
    const p = A.selectedParts();
    reportCtx = { book: p.b, chapter: p.c, verses: p.vs.join(','), text: p.body };
    $('#reportTitle').textContent = 'തെറ്റ് അറിയിക്കുക · ' + p.ref;
    $('#reportVerse').textContent = p.body;
    $('#reportNote').value = '';
    A.clearSelection();
    A.openDialog($('#dlgReport'));
    setTimeout(() => $('#reportNote').focus(), 50);
  }
  $('#dlgReport').addEventListener('close', () => {
    if ($('#dlgReport').returnValue !== 'send' || !reportCtx) return;
    const note = $('#reportNote').value.trim();
    if (!note) { toast('എന്താണ് തെറ്റ് എന്ന് എഴുതുക'); return; }
    Cloud.sendReport(Object.assign({}, reportCtx, { note })).catch(A.cloudError);
    A.Usage.track('report', { b: reportCtx.book, c: reportCtx.chapter, v: reportCtx.verses });
    toast('നന്ദി! എഡിറ്റർമാരെ അറിയിച്ചു ✓', 3500);
    reportCtx = null;
  });

  // the editors' list (☰ → തെറ്റ് റിപ്പോർട്ടുകൾ)
  const dlgRep = listDialog('dlgReports', (view) => renderReports(view || 'open'));
  let reports = [];
  async function openReports() {
    A.openDialog(dlgRep);
    $('#reportsBody').innerHTML = '<p class="hint"><span class="spin"></span> ലോഡ് ചെയ്യുന്നു…</p>';
    try { reports = await Cloud.listReports(); } catch (err) { A.cloudError(err); $('#reportsBody').innerHTML = '<div class="empty-state"><p>ലോഡ് ചെയ്യാനായില്ല.</p></div>'; return; }
    renderReports('open');
  }
  function renderReports(tab) {
    dlgRep.dataset.view = tab;
    $$('#dlgReports [data-rep-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.repTab === tab)));
    const rows = reports.filter((r) => (tab === 'open' ? r.status !== 'done' : r.status === 'done'));
    $('#reportsBody').innerHTML = rows.length ? rows.map((r) => {
      const vs = String(r.verses || '').split(',').map(Number).filter(Boolean);
      const when = r.at ? new Date(r.at).toLocaleDateString('ml-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
      return `<div class="rep-card">
        <div class="r-ref">${esc(A.refText(r.book, r.chapter, vs))} <span class="hint">· ${esc(r.name || r.by || '')} · ${when}</span></div>
        <div class="rep-note">${esc(r.note)}</div>
        ${r.text ? `<div class="r-text">${esc(r.text)}</div>` : ''}
        <div class="lect-actions">
          <button class="btn sm" data-open="${esc(r.book)}/${r.chapter}/${vs[0] || ''}/${vs.length > 1 ? vs[vs.length - 1] : ''}"><svg><use href="#i-book"/></svg>തുറക്കുക</button>
          <button class="btn sm" data-rep-status="${esc(r.id)}">${r.status === 'done' ? 'വീണ്ടും തുറക്കുക' : '✓ തിരുത്തി'}</button>
          <button class="btn sm ghost danger" data-rep-del="${esc(r.id)}"><svg><use href="#i-trash"/></svg></button>
        </div></div>`;
    }).join('') : `<div class="empty-state"><svg><use href="#i-flag"/></svg><p>${tab === 'open' ? 'തുറന്ന റിപ്പോർട്ടുകൾ ഒന്നുമില്ല.' : 'ഒന്നുമില്ല.'}</p></div>`;
  }
  dlgRep.addEventListener('click', async (e) => {
    let el;
    if ((el = e.target.closest('[data-rep-tab]'))) { renderReports(el.dataset.repTab); return; }
    if ((el = e.target.closest('[data-rep-status]'))) {
      const r = reports.find((x) => x.id === el.dataset.repStatus);
      const status = r.status === 'done' ? 'open' : 'done';
      try { await Cloud.setReportStatus(r.id, status); r.status = status; renderReports(dlgRep.dataset.view); } catch (err) { A.cloudError(err); }
      return;
    }
    if ((el = e.target.closest('[data-rep-del]'))) {
      if (!(await A.confirmBox('റിപ്പോർട്ട് നീക്കുക', 'ഈ റിപ്പോർട്ട് നീക്കം ചെയ്യണോ?', 'നീക്കുക'))) return;
      try { await Cloud.deleteReport(el.dataset.repDel); reports = reports.filter((x) => x.id !== el.dataset.repDel); renderReports(dlgRep.dataset.view); } catch (err) { A.cloudError(err); }
    }
  });

  // ======================= editing the prayers, parallels and people & places =======================
  // Whoever may edit chapters (A.can('edit')) gets ✎ on each mystery, prayer, station, parallel and
  // name. An edit is one item of content/{prayers | parallels | names} in Firestore (Cloud.saveContent;
  // firestore.rules → content), laid over the text bundled in js/prayers.js, parallels.js and names.js;
  // without Firebase it stays in this browser. Keys: prayers 'set-<set id>-<n>' { t, ref },
  // 'pr-<n>' { t, x }, 'st-<n>' { t, ref }, 'resp' { x }; parallels and names: the bundled title /
  // name { …the entry } or { del: true }, an added one 'new-<time>'.
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const BASE = { prayers: PR ? clone(PR) : null, parallels: clone(PARALLELS), names: clone(NAMES) };
  const CONTENT_LS = A.cloudMode ? 'contentCloud' : 'content';
  let content = LS.get(CONTENT_LS, {});
  function applyContent() {
    const e = (id) => content[id] || {};
    if (BASE.prayers) {
      const p = clone(BASE.prayers), ep = e('prayers');
      p.rosary.sets.forEach((s) => s.items.forEach((it, i) => { const o = ep[`set-${s.id}-${i}`]; if (o) { it[0] = o.t; it[1] = o.ref; } }));
      p.rosary.prayers.forEach((it, i) => { const o = ep[`pr-${i}`]; if (o) { it[0] = o.t; it[1] = o.x; } });
      p.stations.items.forEach((it, i) => { const o = ep[`st-${i}`]; if (o) { it[0] = o.t; it[1] = o.ref; } });
      if (ep.resp) p.stations.response = ep.resp.x;
      PR = window.PRAYERS = p;
    }
    // parallels / names: bundled entries (edited or removed) in their order, then the added ones
    const merge = (base, ed, keyOf) => {
      const out = [];
      for (const b of base) { const o = ed[keyOf(b)]; if (o && o.del) continue; out.push(Object.assign({}, o || b, { _k: keyOf(b) })); }
      for (const [k, o] of Object.entries(ed).filter(([k]) => k.startsWith('new-')).sort()) if (!o.del) out.push(Object.assign({}, o, { _k: k }));
      return out;
    };
    PARALLELS.splice(0, PARALLELS.length, ...merge(BASE.parallels, e('parallels'), (p) => p.t));
    NAMES.splice(0, NAMES.length, ...merge(BASE.names, e('names'), (n) => n.n));
    parIndex = null;
  }
  // draw an open page again after an edit (here or from another device), where it was
  function redrawOpen() {
    for (const d of [dlgPr, dlgPar, dlgNames]) {
      if (!d.open) continue;
      const body = $('.sheet-body', d), top = body.scrollTop;
      if (d === dlgPr) renderPrayers(pr.tab); else views[d.id](d.dataset.view);
      body.scrollTop = top;
    }
  }
  applyContent();
  A.hooks.content.push((data) => { content = data || {}; LS.set(CONTENT_LS, content); applyContent(); redrawOpen(); });

  function editBtn(key, labelled) {
    if (!key || !A.can('edit')) return '';
    return labelled
      ? `<button class="btn sm ghost" data-edit="${esc(key)}"><svg><use href="#i-edit"/></svg>തിരുത്തുക</button>`
      : `<button class="icon-btn sm edit-ic" data-edit="${esc(key)}" aria-label="തിരുത്തുക"><svg><use href="#i-edit"/></svg></button>`;
  }
  // 'ലൂക്കാ 1:26-38' / 'luk 1:26-38' / 'LUK 8:34-9:1' → 'LUK 1:26-38' (null: not a reference)
  function readRef(s) {
    const m = /^(.+?)\s*(\d+)\s*:\s*(\d+)(?:\s*[-–]\s*(?:(\d+)\s*:\s*)?(\d+))?\s*$/.exec((s || '').trim());
    if (!m) return null;
    const b = A.findBook(m[1], CAT);
    if (!b) return null;
    const ref = `${b} ${+m[2]}:${+m[3]}` + (m[5] ? '-' + (m[4] ? +m[4] + ':' : '') + +m[5] : '');
    return parseRef(ref) ? ref : null;
  }
  const showRef = (ref) => { const i = (ref || '').indexOf(' '); return i > 0 ? `${A.bookName(ref.slice(0, i))} ${ref.slice(i + 1)}` : ref || ''; };
  // a gospel's passage in a parallel: '14:13-21' or '8:34-9:1' ('' = not in this gospel)
  const readPassage = (g, s) => { s = (s || '').replace(/\s+/g, '').replace(/–/g, '-'); return !s ? '' : parseRef(`${g} ${s}`) ? s : null; };

  // which entry a ✎ is for, and its form
  function editSpec(key) {
    if (key.startsWith('par:') || key === 'new:parallels') {
      const p = key === 'new:parallels' ? null : PARALLELS[+key.slice(4)];
      if (key !== 'new:parallels' && !p) return null;
      return { id: 'parallels', key: p ? p._k : 'new-' + Date.now(), title: p ? 'സമാന്തരം തിരുത്തുക' : 'പുതിയ സമാന്തരം',
        base: p && !p._k.startsWith('new-'), added: p && p._k.startsWith('new-'),
        fields: [{ n: 't', l: 'തലക്കെട്ട്', v: p ? p.t : '', req: true },
          ...GOSPELS.map((g) => ({ n: g, l: `${A.bookName(g)} (ഉദാ: 14:13-21)`, v: p ? p[g] || '' : '', ltr: true }))],
        make(v) {
          const o = { t: v.t };
          for (const g of GOSPELS) { const x = readPassage(g, v[g]); if (x === null) return `${A.bookName(g)}: “${v[g]}” ശരിയായ ഭാഗമല്ല`; if (x) o[g] = x; }
          return GOSPELS.filter((g) => o[g]).length >= 2 ? o : 'കുറഞ്ഞത് രണ്ട് സുവിശേഷങ്ങളിലെ ഭാഗം വേണം';
        } };
    }
    if (key.startsWith('name:') || key === 'new:names') {
      const n = key === 'new:names' ? null : NAMES[+key.slice(5)];
      if (key !== 'new:names' && !n) return null;
      return { id: 'names', key: n ? n._k : 'new-' + Date.now(), title: n ? 'തിരുത്തുക · ' + n.n : 'പുതിയ പേര്',
        base: n && !n._k.startsWith('new-'), added: n && n._k.startsWith('new-'),
        fields: [{ n: 'n', l: 'പേര് (ബൈബിളിലെ എഴുത്തുപോലെ)', v: n ? n.n : '', req: true },
          { n: 'k', l: 'തരം', v: n ? n.k : 'p', opts: [['p', 'വ്യക്തി'], ['l', 'സ്ഥലം']] },
          { n: 'a', l: 'മറ്റു പേരുകൾ / എഴുത്തുകൾ (കോമ ഇട്ട്)', v: n ? (n.a || []).join(', ') : '' },
          { n: 'd', l: 'വിവരണം', v: n ? n.d : '', area: 4, req: true },
          { n: 'r', l: 'പ്രധാന ഭാഗങ്ങൾ — ഓരോ വരിയിലും ഒന്ന് (ഉദാ: ഉത്പത്തി 12:1-9)', v: n ? (n.r || []).map(showRef).join('\n') : '', area: 4 }],
        make(v) {
          const r = [];
          for (const line of v.r.split('\n').map((x) => x.trim()).filter(Boolean)) { const x = readRef(line); if (!x) return `“${line}” ശരിയായ വാക്യസൂചനയല്ല`; r.push(x); }
          const o = { n: v.n, k: v.k === 'l' ? 'l' : 'p', d: v.d, r };
          const a = v.a.split(/[,،]/).map((x) => x.trim()).filter(Boolean);
          if (a.length) o.a = a;
          if (n && n.s && v.n === n.n) o.s = n.s;   // the stems for finding inflected forms stay with the same name
          return o;
        } };
    }
    if (!PR) return null;
    const b = BASE.prayers;
    let m;
    if ((m = /^set-(\w+)-(\d+)$/.exec(key))) {
      const s = PR.rosary.sets.find((x) => x.id === m[1]), it = s && s.items[+m[2]];
      if (!it) return null;
      return refItem(key, `${s.name} · ${+m[2] + 1}`, it);
    }
    if ((m = /^st-(\d+)$/.exec(key))) { const it = PR.stations.items[+m[1]]; return it ? refItem(key, `കുരിശിന്റെ വഴി · ${+m[1] + 1}-ാം സ്ഥലം`, it) : null; }
    if ((m = /^pr-(\d+)$/.exec(key))) {
      const it = PR.rosary.prayers[+m[1]];
      if (!it) return null;
      return { id: 'prayers', key, title: 'പ്രാർത്ഥന തിരുത്തുക', base: true,
        fields: [{ n: 't', l: 'പേര്', v: it[0], req: true }, { n: 'x', l: 'പ്രാർത്ഥന', v: it[1], area: 8, req: true }],
        make: (v) => ({ t: v.t, x: v.x }) };
    }
    if (key === 'resp') {
      return { id: 'prayers', key, title: 'ഓരോ സ്ഥലത്തിലും ചൊല്ലുന്നത്', base: true,
        fields: [{ n: 'x', l: 'പ്രാർത്ഥന', v: PR.stations.response, area: 4, req: true }], make: (v) => ({ x: v.x }) };
    }
    return null;
    function refItem(k, title, it) {
      return { id: 'prayers', key: k, title, base: !!b,
        fields: [{ n: 't', l: 'തലക്കെട്ട്', v: it[0], req: true }, { n: 'ref', l: 'ബൈബിൾ ഭാഗം (ഉദാ: ലൂക്കാ 1:26-38)', v: showRef(it[1]), req: true }],
        make(v) { const ref = readRef(v.ref); return ref ? { t: v.t, ref } : `“${v.ref}” ശരിയായ വാക്യസൂചനയല്ല`; } };
    }
  }

  // the form (#dlgContent): സേവ് / യഥാർത്ഥം (back to the bundled text) / നീക്കുക (remove the entry)
  const dlgCt = $('#dlgContent');
  let ctSpec = null;
  function openEdit(key) {
    if (!A.can('edit')) { A.needPermission('edit'); return; }
    const spec = editSpec(key);
    if (!spec || !dlgCt) return;
    ctSpec = spec;
    $('#contentTitle').textContent = spec.title;
    $('#contentFields').innerHTML = spec.fields.map((f) => `<label class="cf"><span>${esc(f.l)}</span>${
      f.opts ? `<select name="${f.n}">${f.opts.map(([v, l]) => `<option value="${v}"${v === f.v ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`
      : f.area ? `<textarea name="${f.n}" rows="${f.area}"${f.req ? ' required' : ''}>${esc(f.v)}</textarea>`
      : `<input type="text" name="${f.n}" value="${esc(f.v)}"${f.req ? ' required' : ''}${f.ltr ? ' dir="ltr" inputmode="numeric"' : ''}>`}</label>`).join('');
    const edited = !!(content[spec.id] || {})[spec.key];
    $('#contentOrig').hidden = !(spec.base && edited);
    $('#contentDel').hidden = !(spec.id !== 'prayers' && (spec.base || spec.added));
    A.openDialog(dlgCt);
  }
  async function saveContent(id, key, value) {
    if (A.cloudMode) {
      if (!A.online()) { toast('ഓൺലൈൻ അല്ല / ലോഗിൻ ചെയ്തിട്ടില്ല — ഇതിന് ഇന്റർനെറ്റ് വേണം', 4000); return false; }
      try { await Cloud.saveContent(id, key, value); } catch (err) { A.cloudError(err); return false; }
    }
    content = Object.assign({}, content, { [id]: Object.assign({}, content[id]) });
    if (value === null) delete content[id][key]; else content[id][key] = value;
    LS.set(CONTENT_LS, content);
    applyContent();
    redrawOpen();
    return true;
  }
  if (dlgCt) {
    $('#contentForm').addEventListener('submit', async (e) => {
      if (e.submitter && e.submitter.value === 'cancel') return;
      e.preventDefault();
      const spec = ctSpec, v = {};
      for (const f of spec.fields) v[f.n] = ($(`[name="${f.n}"]`, dlgCt).value || '').trim();
      const out = spec.make(v);
      if (typeof out === 'string') { toast(out, 4500); return; }
      if (await saveContent(spec.id, spec.key, out)) { dlgCt.close(); toast('സേവ് ചെയ്തു ✓'); }
    });
    $('#contentOrig').addEventListener('click', async () => {
      if (!(await A.confirmBox('യഥാർത്ഥം', 'ഈ തിരുത്തൽ മായ്ച്ച് ആപ്പിലെ യഥാർത്ഥ പാഠം തിരികെ കൊണ്ടുവരട്ടെ?', 'ശരി'))) return;
      if (await saveContent(ctSpec.id, ctSpec.key, null)) { dlgCt.close(); toast('യഥാർത്ഥ പാഠം തിരികെ'); }
    });
    $('#contentDel').addEventListener('click', async () => {
      if (!(await A.confirmBox('നീക്കുക', 'ഇത് എല്ലാവർക്കും പട്ടികയിൽ നിന്ന് നീക്കം ചെയ്യട്ടെ?', 'നീക്കുക'))) return;
      const spec = ctSpec;
      if (!(await saveContent(spec.id, spec.key, spec.added ? null : { del: true }))) return;
      dlgCt.close();
      // the page of the removed entry is gone: back to the list
      const d = spec.id === 'names' ? dlgNames : dlgPar;
      if (d.open && /^\d/.test(d.dataset.view || '')) history.back();
      toast('നീക്കി');
    });
  }
  [dlgPr, dlgPar, dlgNames].forEach((d) => d.addEventListener('click', (e) => {
    const el = e.target.closest('[data-edit], [data-edit-new]');
    if (!el) return;
    e.stopPropagation();
    openEdit(el.dataset.edit || 'new:' + el.dataset.editNew);
  }, true));

  // ======================= menu + deep links =======================
  Object.assign(A.hooks.menu, {
    plans: openPlans,
    listen: () => openListen(),
    prayers: () => openPrayers('rosary'),
    stations: () => openPrayers('stations'),
    memory: openMemory,
    parallels: () => openParallel(null),
    names: () => openNames(null),
    reports: () => { if (!A.can('edit')) { A.needPermission('edit'); return; } openReports(); },
  });
  Object.assign(A.hooks.open, A.hooks.menu);
  if (!NAMES.length) $$('[data-menu="names"]').forEach((el) => el.remove());
  if (!PARALLELS.length) $$('[data-menu="parallels"]').forEach((el) => el.remove());
  if (!synth) $$('[data-menu="listen"], [data-act="listen"]').forEach((el) => el.remove());
  // ☰ shows the streak next to the plans item
  A.hooks.menuShow.push(() => {
    const s = streak(), el = $('#menuStreak');
    if (el) el.textContent = s.n ? `🔥 ${s.n}` : '';
  });
  // ?open=plans&join=CODE: an invitation to a reading group
  const join = new URLSearchParams(location.search).get('join');
  if (join) {
    history.replaceState(history.state, '', location.pathname + location.search.replace(/([?&])join=[^&]*&?/, '$1').replace(/[?&]$/, '') + location.hash);
    setTimeout(() => {
      if (!$('#dlgPlans').open) openPlans();
      $('#joinCode').value = join;
      if (A.online()) joinGroup(join);
      else toast('ഗ്രൂപ്പിൽ ചേരാൻ ലോഗിൻ ചെയ്ത് “ചേരുക” അമർത്തുക', 5000);
    }, 1500);
  }
})();
