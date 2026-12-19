/* FixVerse — shared page behaviour. Requires appliances.js first. */
{
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const BOOK_URL = document.body.dataset.bookingUrl || 'booking.html';

  /* ---- Small line icons ---- */
  const ICONS = {
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><circle cx="7" cy="7" r="1.5"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z"/>',
    home: '<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>',
    arrow: '<path d="M5 12h14M13 5l7 7-7 7"/>',
    back: '<path d="M19 12H5M11 19l-7-7 7-7"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21.2l8.8-8.8a5.5 5.5 0 0 0 0-7.8z"/>',
    spark: '<path d="M12 2v4M12 18v4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M2 12h4M18 12h4M4.9 19.1l2.8-2.8M16.3 7.7l2.8-2.8"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="M15.5 13.3 17 22l-5-3-5 3 1.5-8.7"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>'
  };
  const icon = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;
  window.FV = { icon, $, $$ };
  $$('[data-ico]').forEach(el => { el.outerHTML = icon(el.dataset.ico); });

  /* ---- Appliance art ---- */
  document.body.insertAdjacentHTML('afterbegin', APPLIANCE_DEFS);
  $$('[data-app]').forEach(el => { el.innerHTML = APPLIANCE_SVG[el.dataset.app] || ''; });

  /* ---- Starfield in every .space band ---- */
  $$('.space, .hero-light').forEach(band => {
    const stars = document.createElement('div');
    stars.className = 'stars';
    stars.innerHTML = Array.from({ length: 70 }, () => {
      const r = Math.random();
      const cls = r > .9 ? 'o' : r > .8 ? 'b' : '';
      return `<i class="${cls}" style="left:${(Math.random() * 100).toFixed(2)}%;top:${(Math.random() * 100).toFixed(2)}%;--s:${(Math.random() * 2.2 + 1).toFixed(1)}px;--d:${(Math.random() * 3 + 2).toFixed(1)}s;--delay:${(Math.random() * 3).toFixed(1)}s"></i>`;
    }).join('');
    band.prepend(stars);
  });

  /* ---- Mobile menu ---- */
  const menuBtn = $('.menu-btn'), links = $('.nav-links');
  if (menuBtn) {
    menuBtn.innerHTML = icon('menu');
    menuBtn.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open);
    });
  }

  /* ---- Reveal on scroll ---- */
  const revealObs = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); revealObs.unobserve(e.target); }
  }), { threshold: .15 });
  $$('.reveal').forEach(el => revealObs.observe(el));

  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  /* ---- Hero: orbiting appliances + logo tilt ---- */
  const track = $('.planet-track');
  if (track) {
    track.innerHTML = SERVICES.map((s, i) =>
      `<a class="planet" href="#services" data-go="${s.id}" style="--a:${(i / SERVICES.length * 360).toFixed(0)}deg" aria-label="${s.title}">${APPLIANCE_SVG[s.id]}</a>`).join('');
    const stage = $('.orbit-stage'), logo = $('.orbit-stage .logo');
    if (!reduced) stage.addEventListener('pointermove', e => {
      const b = stage.getBoundingClientRect();
      const x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
      logo.style.transform = `perspective(700px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) scale(1.03)`;
    });
    stage.addEventListener('pointerleave', () => { logo.style.transform = ''; });
  }

  /* ---- Service explorer ---- */
  const tabs = $('.svc-tabs'), panel = $('.svc-panel');
  if (tabs && panel) {
    tabs.innerHTML = SERVICES.map((s, i) =>
      `<button class="svc-tab" role="tab" id="tab-${s.id}" aria-selected="${i === 0}" aria-controls="svc-panel" data-id="${s.id}">${APPLIANCE_SVG[s.id]}<span>${s.name}</span></button>`).join('');
    const show = id => {
      const s = SERVICES.find(x => x.id === id) || SERVICES[0];
      $$('.svc-tab', tabs).forEach(t => t.setAttribute('aria-selected', t.dataset.id === s.id));
      panel.setAttribute('aria-labelledby', `tab-${s.id}`);
      panel.innerHTML = `
        <div class="svc-art">${APPLIANCE_SVG[s.id]}</div>
        <div class="svc-body">
          <h3>${s.title}</h3>
          <p>${s.blurb}</p>
          <ul>${s.signs.map(x => `<li>${x}</li>`).join('')}</ul>
          <a class="btn btn-primary" href="${BOOK_URL}#${s.id}">${icon('calendar')} Book ${s.name.toLowerCase()} repair</a>
        </div>`;
      panel.classList.remove('swap'); void panel.offsetWidth; panel.classList.add('swap');
    };
    tabs.addEventListener('click', e => { const b = e.target.closest('.svc-tab'); if (b) show(b.dataset.id); });
    tabs.addEventListener('keydown', e => {
      if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
      const all = $$('.svc-tab', tabs), i = all.indexOf(document.activeElement);
      if (i < 0) return;
      e.preventDefault();
      const n = all[(i + (/Right|Down/.test(e.key) ? 1 : -1) + all.length) % all.length];
      n.focus(); show(n.dataset.id);
    });
    document.addEventListener('click', e => { const p = e.target.closest('[data-go]'); if (p) show(p.dataset.go); });
    show(SERVICES[0].id);
    // Animate the appliance only while the panel is on screen.
    const liveObs = new IntersectionObserver(([e]) => panel.classList.toggle('live', e.isIntersecting && !reduced), { threshold: .3 });
    liveObs.observe(panel);
  }

  /* ---- Symptom checker ---- */
  const CHECKS = [
    { q: 'I smell gas', level: 'warn', tag: 'Safety first: act now',
      a: 'Do not switch lights or appliances on or off, and do not light anything. Leave the house, then call your gas company or 911 from outside.',
      next: 'Once the utility says it is safe, book us to find and fix the faulty appliance.' },
    { q: 'Fridge is not cooling', app: 'fridge', level: 'safe', tag: 'Common and fixable',
      a: 'Check the temperature dial, make sure nothing blocks the vents inside, and look for dust on the condenser coils. A failed fan, start relay or defrost part is the usual cause.',
      next: 'Keep the doors shut. Food stays safe for about 4 hours in a closed fridge.' },
    { q: "Washer won't drain", app: 'washer', level: 'safe', tag: 'Often a quick fix',
      a: 'Look for a kink in the drain hose and clean the pump filter if your model has one. Otherwise the drain pump or lid switch has likely failed.',
      next: 'Bail out the water before moving the machine.' },
    { q: 'Dryer runs but no heat', app: 'dryer', level: 'warn', tag: 'Check the vent',
      a: 'Electric dryers use two breakers, so check both. A blown thermal fuse often points to a clogged vent, which is a fire risk. Element or igniter failure is next on the list.',
      next: 'Clean the lint screen and avoid running long cycles until it is checked.' },
    { q: 'Dishwasher is leaking', app: 'dishwasher', level: 'safe', tag: 'Fix before floors suffer',
      a: 'Use only dishwasher detergent, and check the door gasket for food or cracks. A worn pump seal or inlet valve is the usual culprit.',
      next: 'Put a towel down and turn off the water supply under the sink if it keeps leaking.' },
    { q: "Oven won't heat", app: 'range', level: 'safe', tag: 'Common and fixable',
      a: 'Make sure the oven is not in timer or lock mode, and check the breaker. A worn bake element, weak igniter or bad temperature sensor is the most likely fault.',
      next: 'If you smell gas at any point, see the gas warning above.' },
    { q: 'Burner keeps clicking', app: 'cooktop', level: 'safe', tag: 'Often moisture',
      a: 'Turn it off, let the burner dry fully and reseat the cap so it sits flat. If clicking continues, the spark switch or module needs replacing.',
      next: 'Do not leave a clicking burner on unattended.' },
    { q: 'Microwave is sparking', app: 'microwave', level: 'warn', tag: 'Stop using it',
      a: 'Unplug it. Check for metal, foil or a gold-rimmed dish. If it still sparks, the waveguide cover or diode is damaged. Microwaves hold high voltage even when unplugged, so never open the case.',
      next: 'Book a technician rather than repairing it yourself.' }
  ];
  const chips = $('.chips'), answer = $('.answer');
  if (chips && answer) {
    chips.innerHTML = CHECKS.map((c, i) => `<button class="chip" aria-pressed="false" data-i="${i}">${c.q}</button>`).join('');
    chips.addEventListener('click', e => {
      const b = e.target.closest('.chip'); if (!b) return;
      $$('.chip', chips).forEach(c => c.setAttribute('aria-pressed', c === b));
      const c = CHECKS[b.dataset.i];
      answer.innerHTML = `
        <span class="tag ${c.level}">${c.tag}</span>
        <h3>${icon(c.level === 'warn' ? 'alert' : 'search')} ${c.q}</h3>
        <p>${c.a}</p>
        <p class="muted">${c.next}</p>
        <a class="btn btn-blue" href="${BOOK_URL}${c.app ? '#' + c.app : ''}">${icon('calendar')} Book a technician</a>`;
      answer.classList.remove('swap'); void answer.offsetWidth; answer.classList.add('swap');
    });
  }

  /* ---- Brands marquee: duplicate for a seamless loop ---- */
  const mq = $('.marquee-track');
  if (mq) mq.innerHTML += mq.innerHTML.replace(/<span/g, '<span aria-hidden="true"');

  /* ---- About: flip cards on tap ---- */
  $$('.value').forEach(v => v.addEventListener('click', () => v.classList.toggle('flip')));
}
