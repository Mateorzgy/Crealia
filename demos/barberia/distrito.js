(() => {
  'use strict';

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const formatMoney = n => '$ ' + Number(n).toLocaleString('es-UY', { maximumFractionDigits: 0 });

  /* ========================================================================
     TOAST & SHARE LINK
     ======================================================================== */
  const toastEl = document.getElementById('distrito-toast');
  const toastText = toastEl?.querySelector('[data-toast-text]');
  let toastTimer = 0;

  function showToast(msg) {
    if (!toastEl || !toastText) return;
    toastText.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove('is-visible'), 3200);
  }

  document.querySelector('[data-share]')?.addEventListener('click', async () => {
    const cleanUrl = location.href.split('#')[0];
    try {
      await navigator.clipboard.writeText(cleanUrl);
      showToast('Enlace de Distrito copiado.');
    } catch {
      showToast('Copiá el enlace desde la barra del navegador.');
    }
  });

  /* ========================================================================
     1. CINEMATIC HERO: CORSA "VER ESCENA" / ESCAPE + SUBTLE DEPTH PARALLAX
     ======================================================================== */
  const heroStage = document.querySelector('.hero-stage');
  const exploreBtn = document.getElementById('hero-explore-btn');
  const returnBtn = document.getElementById('hero-return-btn');

  let isImmersive = false;

  function enterScene() {
    if (!heroStage) return;
    isImmersive = true;
    heroStage.classList.add('is-immersive');
    returnBtn?.focus({ preventScroll: true });
  }

  function exitScene() {
    if (!heroStage) return;
    isImmersive = false;
    heroStage.classList.remove('is-immersive');
    exploreBtn?.focus({ preventScroll: true });
  }

  exploreBtn?.addEventListener('click', enterScene);
  returnBtn?.addEventListener('click', exitScene);
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && isImmersive) exitScene();
  });

  // Pause hero animation when out of viewport or tab hidden (Corsa performance rule)
  if (heroStage && 'IntersectionObserver' in window) {
    let heroVisible = true;
    const syncMotion = () => {
      const pause = reducedMotionQuery.matches || document.hidden || !heroVisible;
      heroStage.classList.toggle('is-paused', pause);
    };
    const ioHero = new IntersectionObserver(
      ([entry]) => {
        heroVisible = entry.isIntersecting;
        syncMotion();
      },
      { threshold: 0.05 }
    );
    ioHero.observe(heroStage);
    document.addEventListener('visibilitychange', syncMotion);
    reducedMotionQuery.addEventListener?.('change', syncMotion);
    syncMotion();
  }

  // Subtle pointer rim lighting + micro-parallax on desktop hero kit
  if (heroStage && !reducedMotionQuery.matches) {
    heroStage.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const r = heroStage.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width;
      const ny = (e.clientY - r.top) / r.height;
      heroStage.style.setProperty('--mx', `${(nx * 100).toFixed(1)}%`);
      heroStage.style.setProperty('--my', `${(ny * 100).toFixed(1)}%`);
      heroStage.style.setProperty('--px', `${((nx - 0.5) * -14).toFixed(1)}px`);
      heroStage.style.setProperty('--py', `${((ny - 0.5) * -8).toFixed(1)}px`);
    });
    heroStage.addEventListener('pointerleave', () => {
      heroStage.style.setProperty('--px', '0px');
      heroStage.style.setProperty('--py', '0px');
    });
  }

  /* ========================================================================
     2. ARSENAL DE PRECISIÓN: FLOATING 3D-TILT DISTRITO-KIT SHOWCASE
     ======================================================================== */
  const TOOLS = {
    maquina: {
      src: 'assets/kit-maquina.webp',
      alt: 'Máquina inalámbrica de corte Distrito en verde bosque, lima pálido y cabezal de acero',
      code: 'CALIBRE 0.5 — 2.0 MM',
      name: 'Máquina inalámbrica de degradado'
    },
    tijeras: {
      src: 'assets/kit-tijeras.webp',
      alt: 'Tijera profesional de barbería Distrito en acero cepillado con aros verde bosque',
      code: 'ACERO TEMPLADO · 6.0"',
      name: 'Tijera ergonómica de precisión'
    },
    brocha: {
      src: 'assets/kit-brocha.webp',
      alt: 'Brocha clásica de afeitado Distrito con cerda natural y mango verde bosque y lima',
      code: 'CERDA NATURAL · ESPUMA TIBIA',
      name: 'Brocha artesanal de afeitado'
    }
  };

  const arsenalStage = document.getElementById('arsenal-stage');
  const arsenalTilt = document.getElementById('arsenal-tilt');
  const arsenalImg = document.getElementById('arsenal-img');
  const arsenalCode = document.getElementById('arsenal-spec-code');
  const arsenalName = document.getElementById('arsenal-spec-name');
  let toolSwapTimer = 0;

  document.querySelectorAll('[data-tool]').forEach(tab => {
    tab.addEventListener('click', () => {
      const tool = TOOLS[tab.dataset.tool];
      if (!tool || !arsenalImg || !arsenalStage) return;

      document.querySelectorAll('[data-tool]').forEach(t => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });

      clearTimeout(toolSwapTimer);
      arsenalStage.classList.add('is-swapping');
      toolSwapTimer = window.setTimeout(() => {
        arsenalImg.src = tool.src;
        arsenalImg.alt = tool.alt;
        if (arsenalCode) arsenalCode.textContent = tool.code;
        if (arsenalName) arsenalName.textContent = tool.name;
        const finish = () => arsenalStage.classList.remove('is-swapping');
        if (arsenalImg.complete) finish();
        else arsenalImg.onload = finish;
      }, reducedMotionQuery.matches ? 0 : 170);
    });
  });

  if (arsenalStage && arsenalTilt && !reducedMotionQuery.matches) {
    arsenalStage.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const r = arsenalStage.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      arsenalTilt.style.setProperty('--ry', `${(nx * 16).toFixed(2)}deg`);
      arsenalTilt.style.setProperty('--rx', `${(-ny * 12).toFixed(2)}deg`);
    });
    arsenalStage.addEventListener('pointerleave', () => {
      arsenalTilt.style.setProperty('--ry', '0deg');
      arsenalTilt.style.setProperty('--rx', '0deg');
    });
  }

  /* ========================================================================
     3. CUT STUDIO + SCHEDULE + LIVE THERMAL BARBER TICKET
     ======================================================================== */
  const DAYS_SCHEDULE = [
    { key: 'mar', label: 'Mar', full: 'Martes', num: '02', busy: ['11:30', '16:30'] },
    { key: 'mie', label: 'Mié', full: 'Miércoles', num: '03', busy: ['10:00', '15:00', '18:00'] },
    { key: 'jue', label: 'Jue', full: 'Jueves', num: '04', busy: ['13:00'] },
    { key: 'vie', label: 'Vie', full: 'Viernes', num: '05', busy: ['10:00', '11:30', '16:30', '18:00'] },
    { key: 'sab', label: 'Sáb', full: 'Sábado', num: '06', busy: ['11:30', '13:00', '15:00'] }
  ];
  const HOURS = ['10:00', '11:30', '13:00', '15:00', '16:30', '18:00', '19:30'];

  const PRESETS = {
    crop: { name: 'Crop Fade', fade: 'Degradado medio', top: 'Corto texturado' },
    clasico: { name: 'Clásico a Tijera', fade: 'A tijera', top: 'Medio peinable' },
    rulos: { name: 'Rulos & Taper', fade: 'Degradado bajo', top: 'Largo natural' }
  };

  const state = {
    preset: 'Crop Fade',
    fade: 'Degradado medio',
    top: 'Corto texturado',
    beard: 'Sin barba',
    beardPrice: 0,
    beardTime: 0,
    tint: 'Sin tinte',
    dayKey: 'mar',
    hour: '10:00'
  };

  const bookingForm = document.getElementById('distrito-booking-form');
  const ticketEl = document.getElementById('distrito-ticket');
  const downloadBtn = document.getElementById('download-ticket-btn');
  const notesInput = document.getElementById('distrito-notes');

  function syncTicket() {
    if (!bookingForm) return;
    const svc = bookingForm.querySelector('[name=servicio]:checked');
    const barber = bookingForm.querySelector('[name=barbero]:checked')?.value || 'Primer barbero libre';
    const dayObj = DAYS_SCHEDULE.find(d => d.key === state.dayKey) || DAYS_SCHEDULE[0];

    const tintPrice = state.tint === 'Sin tinte' ? 0 : 800;
    const tintTime = state.tint === 'Sin tinte' ? 0 : 60;
    const isBeardOnly = svc?.value === 'Barba al detalle';

    const basePrice = Number(svc?.dataset.price || 650);
    const baseTime = Number(svc?.dataset.time || 45);
    const addBeardPrice = isBeardOnly ? 0 : state.beardPrice;
    const addBeardTime = isBeardOnly ? 0 : state.beardTime;

    const totalPrice = basePrice + addBeardPrice + tintPrice;
    const totalTime = baseTime + addBeardTime + tintTime;

    const styleLine = isBeardOnly
      ? 'Perfilado y rebaje de barba'
      : `${state.fade} · ${state.top}${state.tint === 'Sin tinte' ? '' : ' · Tinte ' + state.tint}`;

    document.querySelector('[data-ticket-day]').textContent = `${dayObj.full} ${dayObj.num}`;
    document.querySelector('[data-ticket-hour]').textContent = state.hour;
    document.querySelector('[data-ticket-service]').textContent = svc?.value || 'Corte de autor';
    document.querySelector('[data-ticket-preset]').textContent = isBeardOnly ? 'Solo barba' : state.preset;
    document.querySelector('[data-ticket-style]').textContent = styleLine;
    document.querySelector('[data-ticket-beard]').textContent = isBeardOnly ? 'Ritual toalla tibia' : state.beard;
    document.querySelector('[data-ticket-barber]').textContent = barber;
    document.querySelector('[data-ticket-time]').textContent = `${totalTime} min`;
    document.querySelector('[data-ticket-price]').textContent = formatMoney(totalPrice);

    const noteVal = notesInput?.value.trim() || '';
    const notesOut = document.querySelector('[data-ticket-notes]');
    if (notesOut) {
      notesOut.textContent = noteVal ? `Nota: ${noteVal}` : '';
      notesOut.hidden = !noteVal;
    }

    const colorSummary = document.getElementById('color-summary');
    if (colorSummary) {
      colorSummary.textContent =
        state.tint === 'Sin tinte' ? 'Tu tono natural' : `${state.tint} · +$800 · +60 min`;
    }
  }

  function applyFadeButton(btn) {
    state.fade = btn.dataset.fade;
    document.querySelectorAll('[data-fade]').forEach(b => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    const mmEl = document.getElementById('fade-mm-label');
    const fillEl = document.getElementById('fade-gauge-fill');
    if (mmEl) mmEl.textContent = btn.dataset.mm;
    if (fillEl) fillEl.style.width = `${btn.dataset.pct}%`;
    syncTicket();
  }

  function applyTopButton(btn) {
    state.top = btn.dataset.top;
    document.querySelectorAll('[data-top]').forEach(b => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    syncTicket();
  }

  // Visual Style Presets
  document.querySelectorAll('[data-style-preset]').forEach(card => {
    card.addEventListener('click', () => {
      const p = PRESETS[card.dataset.stylePreset];
      if (!p) return;
      state.preset = p.name;
      document.querySelectorAll('[data-style-preset]').forEach(c => {
        const active = c === card;
        c.classList.toggle('is-active', active);
        c.setAttribute('aria-pressed', String(active));
      });
      const fadeBtn = document.querySelector(`[data-fade="${p.fade}"]`);
      const topBtn = document.querySelector(`[data-top="${p.top}"]`);
      if (fadeBtn) applyFadeButton(fadeBtn);
      if (topBtn) applyTopButton(topBtn);
      showToast(`Referencia ${p.name} aplicada a tu ticket.`);
    });
  });

  document.querySelectorAll('[data-fade]').forEach(btn =>
    btn.addEventListener('click', () => applyFadeButton(btn))
  );
  document.querySelectorAll('[data-top]').forEach(btn =>
    btn.addEventListener('click', () => applyTopButton(btn))
  );

  document.querySelectorAll('[data-beard]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.beard = btn.dataset.beard;
      state.beardPrice = Number(btn.dataset.bprice || 0);
      state.beardTime = Number(btn.dataset.btime || 0);
      document.querySelectorAll('[data-beard]').forEach(b => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      syncTicket();
    });
  });

  document.querySelectorAll('[data-tint]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.tint = btn.dataset.tint;
      document.querySelectorAll('[data-tint]').forEach(b => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      syncTicket();
    });
  });

  notesInput?.addEventListener('input', syncTicket);
  bookingForm?.addEventListener('change', syncTicket);

  // Days & Time Slots with realistic occupied hours
  const daysWrap = document.getElementById('distrito-days');
  const timesWrap = document.getElementById('distrito-times');

  function renderDays() {
    if (!daysWrap) return;
    daysWrap.replaceChildren();
    DAYS_SCHEDULE.forEach(d => {
      const active = state.dayKey === d.key;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `day-pill ${active ? 'is-active' : ''}`;
      btn.setAttribute('aria-pressed', String(active));
      btn.innerHTML = `<span>${d.label}</span><strong>${d.num}</strong>`;
      btn.addEventListener('click', () => {
        state.dayKey = d.key;
        const firstFree = HOURS.find(h => !d.busy.includes(h)) || HOURS[0];
        if (d.busy.includes(state.hour)) state.hour = firstFree;
        renderDays();
        renderTimes();
        syncTicket();
      });
      daysWrap.append(btn);
    });
  }

  function renderTimes() {
    if (!timesWrap) return;
    timesWrap.replaceChildren();
    const dayObj = DAYS_SCHEDULE.find(d => d.key === state.dayKey) || DAYS_SCHEDULE[0];
    HOURS.forEach(hr => {
      const busy = dayObj.busy.includes(hr);
      const active = !busy && state.hour === hr;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `time-pill ${busy ? 'is-busy' : ''} ${active ? 'is-active' : ''}`;
      btn.disabled = busy;
      btn.setAttribute('aria-pressed', String(active));
      btn.innerHTML = `<span>${hr}</span><small>${busy ? 'Ocupado' : 'Libre'}</small>`;
      if (!busy) {
        btn.addEventListener('click', () => {
          state.hour = hr;
          renderTimes();
          syncTicket();
        });
      }
      timesWrap.append(btn);
    });
  }

  // Animated Thermal Ticket Printing on Submit
  bookingForm?.addEventListener('submit', e => {
    e.preventDefault();
    if (!ticketEl) return;
    const folio = `#D-2026-${String(Math.floor(1000 + Math.random() * 9000))}`;
    document.querySelector('[data-ticket-folio]').textContent = folio;
    document.querySelector('[data-ticket-status]').textContent =
      'Ticket de demostración listo · No hay ningún turno reservado.';
    if (downloadBtn) downloadBtn.hidden = false;

    ticketEl.classList.remove('is-printing');
    void ticketEl.offsetWidth;
    ticketEl.classList.add('is-printing');
    ticketEl.scrollIntoView({
      behavior: reducedMotionQuery.matches ? 'instant' : 'smooth',
      block: 'center'
    });
    showToast('Ticket térmico de prueba impreso.');
  });

  downloadBtn?.addEventListener('click', () => {
    if (!ticketEl) return;
    const text =
      'DISTRITO — TICKET DE EJEMPLO (SIN RESERVA)\n\n' +
      ticketEl.innerText +
      '\n\nDemo creada por Crealia. No es un comprobante de reserva real.';
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'distrito-ticket-ejemplo.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  /* ========================================================================
     4. SUBTLE SCROLL REVEAL
     ======================================================================== */
  const revealEls = [...document.querySelectorAll('.d-reveal')];
  if (reducedMotionQuery.matches || !('IntersectionObserver' in window)) {
    revealEls.forEach(el => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
    );
    revealEls.forEach(el => io.observe(el));
  }

  renderDays();
  renderTimes();
  syncTicket();
})();
