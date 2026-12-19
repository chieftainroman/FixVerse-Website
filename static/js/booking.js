/* FixVerse booking flow. Requires appliances.js and main.js first.
   The Django template sets data-endpoint and data-availability on the form.
   Opened as a plain HTML file (no backend), it runs in preview mode and sends nothing. */
{
  const { $, $$, icon } = window.FV;
  const form = $('#book');
  const FORM_ENDPOINT = form.dataset.endpoint || '';
  const AVAILABILITY_URL = form.dataset.availability || '';
  // Fallback schedule for preview mode; the server's schedule wins when available.
  const HOURS = { // day of week -> arrival windows [startHour, endHour]
    1: [[8, 10], [10, 12], [12, 14], [14, 16], [16, 18]],
    2: [[8, 10], [10, 12], [12, 14], [14, 16], [16, 18]],
    3: [[8, 10], [10, 12], [12, 14], [14, 16], [16, 18]],
    4: [[8, 10], [10, 12], [12, 14], [14, 16], [16, 18]],
    5: [[8, 10], [10, 12], [12, 14], [14, 16], [16, 18]],
    6: [[9, 11], [11, 13]]
  };
  const BOOK_AHEAD_DAYS = 45;
  const PHONE = '(555) 123-4567';

  const OPTIONS = [...SERVICES, { id: 'other', name: 'Something else', signs: [] }];

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const lastDay = new Date(today); lastDay.setDate(lastDay.getDate() + BOOK_AHEAD_DAYS);
  let serverWindows = null; // { 'YYYY-MM-DD': [[start, end], ...] } from the backend
  const state = { step: 0, maxStep: 0, app: '', issues: [], date: '', slot: '', month: today.getMonth(), year: today.getFullYear() };

  const fmtHour = h => `${((h + 11) % 12) + 1} ${h < 12 ? 'am' : 'pm'}`;
  const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const parseYmd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---- Step 1: appliance cards ---- */
  $('#app-grid').innerHTML = OPTIONS.map(o => `
    <div class="app-opt">
      <input type="radio" name="appliance" id="app-${o.id}" value="${o.id}">
      <label for="app-${o.id}">${APPLIANCE_SVG[o.id]}<span>${o.name}</span></label>
    </div>`).join('');
  $('#app-grid').addEventListener('change', e => { setApp(e.target.value); setTimeout(() => go(1), 250); });

  function setApp(id) {
    state.app = id;
    const r = $(`#app-${id}`); if (r) r.checked = true;
    const o = OPTIONS.find(x => x.id === id);
    state.issues = state.issues.filter(i => o.signs.includes(i));
    $('#issue-chips').innerHTML = o.signs.map(s => `<button type="button" class="chip" aria-pressed="${state.issues.includes(s)}">${s}</button>`).join('')
      || '<span class="muted">Describe the appliance and problem below.</span>';
    $('#app-msg').textContent = '';
    summary();
  }
  $('#issue-chips').addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    const s = b.textContent, on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', on);
    state.issues = on ? [...state.issues, s] : state.issues.filter(x => x !== s);
    summary();
  });

  /* ---- Step 3: calendar + slots ---- */
  const slotsFor = d => {
    if (serverWindows) return serverWindows[ymd(d)] || [];
    const list = HOURS[d.getDay()] || [];
    if (ymd(d) !== ymd(new Date())) return list;
    const now = new Date().getHours() + 1; // need an hour's notice
    return list.filter(([s]) => s >= now);
  };
  function drawCal() {
    const first = new Date(state.year, state.month, 1);
    $('#cal-title').textContent = first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    $('#cal-prev').disabled = state.year === today.getFullYear() && state.month === today.getMonth();
    $('#cal-next').disabled = new Date(state.year, state.month + 1, 1) > lastDay;
    const days = new Date(state.year, state.month + 1, 0).getDate();
    const dows = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    let html = dows.map(d => `<span class="dow">${d}</span>`).join('') + '<span></span>'.repeat(first.getDay());
    for (let n = 1; n <= days; n++) {
      const d = new Date(state.year, state.month, n), key = ymd(d);
      const open = d >= today && d <= lastDay && slotsFor(d).length > 0;
      html += `<button type="button" data-date="${key}" ${open ? '' : 'disabled'} aria-pressed="${state.date === key}" class="${key === ymd(today) ? 'today' : ''}" aria-label="${d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}${open ? '' : ', unavailable'}">${n}</button>`;
    }
    $('#cal').innerHTML = html;
    drawSlots();
  }
  function drawSlots() {
    if (!state.date) { $('#slots').innerHTML = '<p class="muted" style="grid-column:1/-1;margin:0">Choose a day to see arrival windows.</p>'; return; }
    $('#slots').innerHTML = slotsFor(parseYmd(state.date)).map(([s, e]) => {
      const k = `${s}-${e}`;
      return `<button type="button" class="slot" data-slot="${k}" aria-pressed="${state.slot === k}">${fmtHour(s)} – ${fmtHour(e)}<small>${s < 12 ? 'Morning' : s < 16 ? 'Afternoon' : 'Evening'}</small></button>`;
    }).join('');
  }
  $('#cal').addEventListener('click', e => {
    const b = e.target.closest('button[data-date]'); if (!b || b.disabled) return;
    if (state.date !== b.dataset.date) state.slot = '';
    state.date = b.dataset.date;
    $$('#cal button').forEach(x => x.setAttribute('aria-pressed', x === b));
    drawSlots(); summary(); $('#when-msg').textContent = '';
  });
  $('#slots').addEventListener('click', e => {
    const b = e.target.closest('.slot'); if (!b) return;
    state.slot = b.dataset.slot;
    $$('#slots .slot').forEach(x => x.setAttribute('aria-pressed', x === b));
    summary(); $('#when-msg').textContent = '';
  });
  $('#cal-prev').addEventListener('click', () => { state.month--; if (state.month < 0) { state.month = 11; state.year--; } drawCal(); });
  $('#cal-next').addEventListener('click', () => { state.month++; if (state.month > 11) { state.month = 0; state.year++; } drawCal(); });

  /* ---- Validation ---- */
  const setErr = (id, msg) => {
    const f = $(`#${id}`).closest('.field');
    f.classList.toggle('err', !!msg);
    const m = f.querySelector('.msg'); if (m) m.textContent = msg || '';
    return !msg;
  };
  const RULES = {
    name: v => v.trim().length >= 2 || 'Please enter your name.',
    phone: v => v.replace(/\D/g, '').length >= 10 || 'Please enter a phone number we can reach you on.',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || 'Please enter your email so we can send your confirmation.',
    street: v => v.trim().length >= 4 || 'Please enter the street address.',
    city: v => v.trim().length >= 2 || 'Please enter the city.',
    zip: v => /^\d{5}(-\d{4})?$/.test(v.trim()) || 'Please enter a 5-digit ZIP code.'
  };
  const checkField = id => { const r = RULES[id]($(`#${id}`).value); return setErr(id, r === true ? '' : r); };
  Object.keys(RULES).forEach(id => $(`#${id}`).addEventListener('blur', () => checkField(id)));

  function valid(step) {
    if (step === 0 && !state.app) { $('#app-msg').textContent = 'Choose the appliance that needs repair.'; return false; }
    if (step === 1 && !state.issues.length && $('#issue').value.trim().length < 5) { setErr('issue', 'Tap an issue above or describe the problem in a few words.'); return false; }
    if (step === 1) setErr('issue', '');
    if (step === 2 && (!state.date || !state.slot)) { $('#when-msg').textContent = state.date ? 'Pick an arrival window.' : 'Pick a day, then an arrival window.'; return false; }
    if (step === 3) {
      const bad = Object.keys(RULES).filter(id => !checkField(id));
      if (bad.length) { $(`#${bad[0]}`).focus(); return false; }
    }
    return true;
  }

  /* ---- Step navigation ---- */
  function go(step) {
    state.step = step;
    state.maxStep = Math.max(state.maxStep, Math.min(step, 3));
    $$('.pane').forEach(p => p.classList.toggle('active', +p.dataset.step === step));
    $$('.stepper li').forEach((li, i) => {
      li.className = i < step ? 'done' : i === step ? 'now' : '';
      li.querySelector('button').disabled = i > state.maxStep || step === 4;
    });
    $('#pane-nav').hidden = step === 4;
    $('#back').style.visibility = step === 0 ? 'hidden' : 'visible';
    $('#next').innerHTML = step === 3 ? `${icon('check')} Request appointment` : `Continue ${icon('arrow')}`;
    if (step === 2) drawCal();
    if (form.getBoundingClientRect().top < 0) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    snapshot();
  }
  $('#next').addEventListener('click', () => { if (valid(state.step)) state.step === 3 ? submit() : go(state.step + 1); });
  $('#back').addEventListener('click', () => go(Math.max(0, state.step - 1)));
  $('.stepper').addEventListener('click', e => {
    const b = e.target.closest('button[data-to]'); if (!b || b.disabled) return;
    const to = +b.dataset.to;
    if (to <= state.step || [...Array(to).keys()].every(valid)) go(to);
  });

  /* ---- Summary ---- */
  function whenText() {
    if (!state.date) return '';
    const d = parseYmd(state.date).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
    if (!state.slot) return d;
    const [s, e] = state.slot.split('-').map(Number);
    return `${d}, ${fmtHour(s)} – ${fmtHour(e)}`;
  }
  const put = (id, text, empty) => { const el = $(id); el.textContent = text || empty; el.classList.toggle('empty', !text); };
  function summary() {
    const o = OPTIONS.find(x => x.id === state.app);
    $('#sum-art').innerHTML = APPLIANCE_SVG[state.app || 'other'];
    $('#sum-art').classList.add('live');
    put('#s-app', o ? (o.title || o.name) : '', 'Not chosen yet');
    const desc = [...state.issues, $('#issue').value.trim()].filter(Boolean).join('; ');
    put('#s-issue', desc.length > 140 ? desc.slice(0, 140) + '…' : desc, 'Not described yet');
    put('#s-when', whenText(), 'Not picked yet');
    put('#s-where', [$('#street').value.trim(), $('#city').value.trim(), $('#zip').value.trim()].filter(Boolean).join(', '), 'Not entered yet');
    snapshot();
  }
  form.addEventListener('input', summary);

  /* ---- Submit ---- */
  const csrfToken = () => (document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/) || [])[1] || '';
  const FIELD_STEP = { appliance: 0, brand: 1, age: 1, issues: 1, description: 1, date: 2, start_hour: 2, end_hour: 2 };
  const FIELD_ID = { description: 'issue', zip_code: 'zip', contact_preference: 'contact' };

  async function loadAvailability() {
    if (!AVAILABILITY_URL) return;
    try {
      const r = await fetch(AVAILABILITY_URL, { headers: { Accept: 'application/json' } });
      if (!r.ok) return;
      serverWindows = (await r.json()).windows || {};
      if (state.date && !slotsFor(parseYmd(state.date)).some(([a, b]) => `${a}-${b}` === state.slot)) state.slot = '';
      if (state.step === 2) drawCal();
      summary();
    } catch { /* keep the fallback schedule */ }
  }

  function showServerErrors(fields = {}) {
    let first = null;
    for (const [name, msgs] of Object.entries(fields)) {
      const step = FIELD_STEP[name] ?? 3;
      if (first === null || step < first) first = step;
      const el = $(`#${FIELD_ID[name] || name}`);
      if (el && el.closest('.field')) setErr(el.id, msgs[0]);
      else if (step === 2) $('#when-msg').textContent = msgs[0];
      else if (step === 0) $('#app-msg').textContent = msgs[0];
    }
    return first;
  }

  async function submit() {
    const o = OPTIONS.find(x => x.id === state.app);
    const [start_hour, end_hour] = state.slot.split('-').map(Number);
    const data = {
      appliance: state.app, brand: $('#brand').value, age: $('#age').value,
      issues: state.issues, description: $('#issue').value.trim(),
      date: state.date, start_hour, end_hour,
      name: $('#name').value.trim(), phone: $('#phone').value.trim(), email: $('#email').value.trim(),
      street: $('#street').value.trim(), city: $('#city').value.trim(), zip_code: $('#zip').value.trim(),
      contact_preference: $('#contact').value, notes: $('#notes').value.trim(),
      website: $('#website') ? $('#website').value : ''
    };
    const btn = $('#next'); btn.disabled = true; btn.textContent = 'Sending…';
    alertBox('');
    let reference = '';
    if (FORM_ENDPOINT) {
      let r, body = {};
      try {
        r = await fetch(FORM_ENDPOINT, {
          method: 'POST', credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-CSRFToken': csrfToken() },
          body: JSON.stringify(data)
        });
        body = await r.json().catch(() => ({}));
      } catch { r = null; }
      btn.disabled = false; btn.innerHTML = `${icon('check')} Request appointment`;
      if (!r || !r.ok) {
        if (r && r.status === 409) { state.slot = ''; await loadAvailability(); }
        const step = r ? showServerErrors(body.fields) : null;
        if (step !== null && step !== undefined && step !== 3) go(step);
        alertBox(body.error || `We couldn't send your request. Please try again or call ${PHONE}.`);
        return;
      }
      reference = body.reference || '';
    }
    btn.disabled = false;
    const firstName = data.name.split(' ')[0];
    $('#done-title').textContent = reference ? `Thanks, ${firstName}! Request received` : 'Your request is ready';
    $('#done-text').innerHTML = `${esc(o.title || o.name)} on <strong>${esc(whenText())}</strong>. We'll confirm by ${esc(data.contact_preference.toLowerCase())} shortly.`
      + (reference ? ` A confirmation email is on its way to ${esc(data.email)}. Your reference is <strong>${esc(reference)}</strong>.` : '');
    $('#done-note').textContent = reference ? '' : 'Preview mode: this request was not sent anywhere. Run the Django backend to receive bookings.';
    go(4);
  }
  function alertBox(msg) {
    let el = $('#send-err');
    if (!el) { el = document.createElement('p'); el.id = 'send-err'; el.className = 'msg'; el.setAttribute('role', 'alert'); $('#pane-nav').before(el); }
    el.textContent = msg;
    el.hidden = !msg;
  }
  $('#restart').addEventListener('click', () => {
    form.reset();
    Object.assign(state, { step: 0, maxStep: 0, app: '', issues: [], date: '', slot: '' });
    loadAvailability();
    $$('.field.err').forEach(f => f.classList.remove('err'));
    $('#issue-chips').innerHTML = '';
    summary(); go(0);
  });

  /* ---- Keep progress if the page reloads (no passwords or payment data here) ---- */
  const FIELDS = ['brand', 'age', 'issue', 'name', 'phone', 'email', 'street', 'city', 'zip', 'contact', 'notes'];
  function snapshot() { window.claude?.hot?.snapshot?.(() => ({ ...state, fields: Object.fromEntries(FIELDS.map(f => [f, $(`#${f}`).value])) })); }
  function start(saved = {}) {
    if (saved.fields) FIELDS.forEach(f => { if (saved.fields[f] != null) $(`#${f}`).value = saved.fields[f]; });
    const hashApp = location.hash.slice(1);
    const app = saved.app || (OPTIONS.some(o => o.id === hashApp) ? hashApp : '');
    Object.assign(state, { issues: saved.issues || [], date: saved.date || '', slot: saved.slot || '' });
    if (saved.month != null) Object.assign(state, { month: saved.month, year: saved.year });
    if (app) setApp(app);
    summary();
    const step = saved.step != null && saved.step < 4 ? saved.step : app ? 1 : 0;
    state.maxStep = saved.maxStep ?? step;
    go(step);
  }
  window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
  loadAvailability();
}
