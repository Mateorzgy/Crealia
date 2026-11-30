(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const formatMoney = n => '$ ' + Number(n).toLocaleString('es-UY', { maximumFractionDigits: 0 });

  /* ========================================================================
     DATA: 6 SIGNATURE RITUALS + 5 COMBINABLE UPGRADES (DEMO DATA)
     ======================================================================== */
  const RITUALS = [
    {
      id: 'facial-luminosidad',
      category: 'facial',
      categoryLabel: 'Facial',
      name: 'Ritual Facial Luminosidad Botánica',
      duration: 60,
      price: 1850,
      image: 'assets/aura-facial.webp',
      alt: 'Masaje facial escultor suave con luz natural cálida en cabina Aura',
      shortDesc: 'Limpieza en dos pasos, exfoliación enzimática suave, masaje facial escultor y mascarilla hidratante de caléndula.',
      focus: 'Piel descansada, luminosa y sin tirantez',
      idealFor: 'Pieles apagadas por cansancio, cambios de estación o falta de descanso que buscan luz inmediata sin procedimientos agresivos.',
      steps: [
        'Bienvenida con infusión tibia y limpieza suave con leche botánica y toalla húmeda.',
        'Exfoliación enzimática delicada para afinar textura respetando la barrera natural.',
        'Masaje facial escultor y drenante de 20 minutos en pómulos, mandíbula y frente.',
        'Mascarilla calmante de caléndula y cierre con sérum botánico e hidratación ligera.'
      ],
      benefits: ['Luminosidad pareja', 'Relaja mandíbula y entrecejo', 'Hidratación profunda', 'Apto todo el año']
    },
    {
      id: 'facial-calma',
      category: 'facial',
      categoryLabel: 'Facial',
      name: 'Facial Calma & Barrera Sensible',
      duration: 55,
      price: 1700,
      image: '../assets/estetica-3.jpg',
      alt: 'Frasco ámbar de sérum botánico bajo sombras suaves de luz natural',
      shortDesc: 'Protocolo sin fragancias sintéticas con compresas tibias de manzanilla, drenaje delicado y velo descongestivo.',
      focus: 'Alivio inmediato para pieles reactivas o sensibilizadas',
      idealFor: 'Pieles con rojeces, sensibilidad al clima o estrés cutáneo que necesitan bajar inflamación y recuperar confort.',
      steps: [
        'Escucha breve del estado de tu piel y limpieza sin sulfatos ni aromas añadidos.',
        'Compresas tibias de manzanilla orgánica y bruma mineral remineralizante.',
        'Drenaje linfático manual muy suave para descongestionar contorno y mejillas.',
        'Velo reparador de avena coloidal y ceramidas para sellar la hidratación.'
      ],
      benefits: ['Baja rojeces', 'Sin fragancias sintéticas', 'Refuerza la barrera', 'Sensación de frescura']
    },
    {
      id: 'masaje-pausa',
      category: 'masaje',
      categoryLabel: 'Masaje',
      name: 'Masaje de Pausa Profunda',
      duration: 50,
      price: 1550,
      image: '../assets/estetica-2.jpg',
      alt: 'Gota de aceite esencial botánico tibio cayendo sobre la mano antes del masaje',
      shortDesc: 'Maniobras lentas y envolventes en cuello, espalda y hombros con aceite tibio de lavanda y bergamota.',
      focus: 'Bajar el ritmo mental y soltar tensión cotidiana',
      idealFor: 'Semanas intensas frente a pantallas o jornadas de mucho ritmo en las que necesitás una pausa serena de menos de una hora.',
      steps: [
        'Respiración guiada breve con inhalación suave de aceite esencial elegido.',
        'Aplicación de aceite vegetal tibio con pases largos de espalda y zona cervical.',
        'Trabajo pausado en trapecios, omóplatos y cuero cabelludo para liberar estrés.',
        'Cierre con compresa tibia en pies y minutos de silencio antes de incorporarte.'
      ],
      benefits: ['Calma el sistema nervioso', 'Descarga cuello y hombros', 'Aceite vegetal tibio', 'Ritmo pausado']
    },
    {
      id: 'masaje-piedras',
      category: 'masaje',
      categoryLabel: 'Masaje',
      name: 'Masaje Descontracturante & Basalto',
      duration: 70,
      price: 2150,
      image: 'assets/aura-massage.webp',
      alt: 'Masaje terapéutico con piedras volcánicas tibias sobre espalda en camilla de lino natural',
      shortDesc: 'Trabajo focalizado en fascia y musculatura profunda combinado con el calor sostenido de piedras volcánicas.',
      focus: 'Alivio profundo de contracturas con calor terapéutico',
      idealFor: 'Quienes cargan tensión lumbar, dorsal o cervical persistente y prefieren presión media a firme acompañada de calor.',
      steps: [
        'Evaluación rápida de zonas sobrecargadas y ajuste de intensidad preferida.',
        'Apertura muscular con piedras volcánicas tibias deslizadas a lo largo de la espalda.',
        'Maniobras profundas y lentas en puntos de tensión cervical, escapular y lumbar.',
        'Estiramiento suave de cuello y hombros seguido de infusión herbal.'
      ],
      benefits: ['Libera contracturas', 'Calor volcánico sostenido', 'Mejora movilidad cervical', 'Presión regulable']
    },
    {
      id: 'ritual-completo',
      category: 'completo',
      categoryLabel: 'Ritual completo',
      name: 'Ritual Aura Completo',
      duration: 95,
      price: 2950,
      image: 'assets/aura-ritual.webp',
      alt: 'Infusión de manzanilla en taza cerámica, toalla de lino, aceite ámbar y piedras sobre travertino',
      shortDesc: 'Nuestra experiencia insignia: recepción con infusión herbal, masaje corporal completo y ritual facial luminoso.',
      focus: 'Cuerpo y rostro en una misma pausa sin apuro',
      idealFor: 'Regalarte (o regalar) una mañana o tarde de desconexión real donde no tenés que elegir entre cuerpo o rostro.',
      steps: [
        'Recepción en cabina privada con infusión botánica de estación y toalla tibia.',
        'Masaje corporal relajante de 45 minutos con aceite tibio personalizado.',
        'Ritual facial hidratante de 40 minutos con masaje escultor y mascarilla calmante.',
        'Cierre craneofacial y tiempo de descanso suave antes de volver al exterior.'
      ],
      benefits: ['Cuerpo + rostro', '95 minutos sin apuro', 'Infusión de bienvenida', 'Ideal para regalar']
    },
    {
      id: 'renovacion-corporal',
      category: 'completo',
      categoryLabel: 'Ritual completo',
      name: 'Pausa de Renovación Corporal',
      duration: 80,
      price: 2550,
      image: 'assets/aura-hero.webp',
      alt: 'Composición minimalista en piedra travertino con lino natural, sérum ámbar y cerámica artesanal',
      shortDesc: 'Exfoliación mineral tibia de cuerpo entero, envoltura nutritiva de karité y masaje craneofacial de cierre.',
      focus: 'Piel aterciopelada y sensación liviana de pies a cabeza',
      idealFor: 'Cambios de temporada o momentos en los que sentís la piel seca y buscás una renovación integral suave.',
      steps: [
        'Cepillado corporal en seco con cerdas suaves para activar la circulación.',
        'Exfoliación mineral tibia con sales finas y aceite de almendras dulces.',
        'Envoltura tibia con manteca de karité batida mientras recibís masaje craneofacial.',
        'Hidratación final con emulsión ligera de neroli y sándalo.'
      ],
      benefits: ['Renueva la textura corporal', 'Nutrición profunda', 'Incluye masaje craneal', 'Aroma cálido sutil']
    }
  ];

  const ADDONS = [
    {
      id: 'piedras-calientes',
      name: 'Piedras calientes de basalto',
      duration: 15,
      price: 450,
      desc: 'Calor terapéutico sostenido en cervicales, espalda baja y palmas para profundizar la relajación.'
    },
    {
      id: 'gua-sha',
      name: 'Drenaje facial con Gua Sha de cuarzo',
      duration: 15,
      price: 520,
      desc: 'Maniobras suaves con piedra fría que descongestionan el contorno de ojos y relajan la mandíbula.'
    },
    {
      id: 'velo-colageno',
      name: 'Velo de colágeno & ácido hialurónico',
      duration: 20,
      price: 590,
      desc: 'Hidratación intensiva de efecto descanso inmediato, ideal antes de un evento o viaje.'
    },
    {
      id: 'aromaterapia',
      name: 'Aromaterapia personalizada',
      duration: 10,
      price: 320,
      desc: 'Blend botánico preparado en el momento (calma, claridad o energía suave) para acompañar toda la sesión.'
    },
    {
      id: 'craneofacial',
      name: 'Masaje craneofacial y reflexología plantar',
      duration: 20,
      price: 490,
      desc: 'Veinte minutos adicionales enfocados en cuero cabelludo, sienes y pies para desconectar por completo.'
    }
  ];

  const TIME_SLOTS = ['09:30', '11:00', '12:30', '14:30', '16:00', '17:30', '19:00'];
  const MONTHS_ES = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];
  const DAYS_ES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

  /* ========================================================================
     APP STATE
     ======================================================================== */
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const state = {
    category: 'all',
    selectedRitualId: RITUALS[0].id,
    selectedAddons: new Set(),
    viewYear: today.getFullYear(),
    viewMonth: today.getMonth(),
    selectedDateKey: null,
    selectedTime: null,
    guideGoal: 'glow',
    guideTime: 'short',
    consultTopic: 'Tratamiento ideal',
    drawerRitualId: null,
    drawerReturnFocus: null
  };

  /* ========================================================================
     TOAST & SHARE LINK
     ======================================================================== */
  const toastEl = document.getElementById('aura-toast');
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
      showToast('Enlace de Aura copiado.');
    } catch {
      showToast('Copiá el enlace desde la barra del navegador.');
    }
  });

  /* ========================================================================
     CALENDAR AVAILABILITY MODEL (REAL DATES + REALISTIC OCCUPIED DAYS/SLOTS)
     ======================================================================== */
  const toDateKey = d =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  function parseDateKey(key) {
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function formatLongDate(key) {
    const d = parseDateKey(key);
    return `${DAYS_ES[d.getDay()]} ${d.getDate()} de ${MONTHS_ES[d.getMonth()].toLowerCase()}`;
  }

  function diffDaysFromToday(d) {
    return Math.round((d.getTime() - today.getTime()) / 86400000);
  }

  /**
   * Computes realistic availability for any date relative to today:
   * - Past dates: 'past'
   * - Sundays (0) & Mondays (1): 'closed' (studio rest days)
   * - Specific upcoming dates clearly marked 'full' (occupied) or 'few' (1-2 slots left)
   * - Open dates carry per-slot occupancy so visitors see both free & occupied times
   */
  function getDaySchedule(dateObj) {
    const diff = diffDaysFromToday(dateObj);
    const dow = dateObj.getDay();

    if (diff < 0) {
      return { status: 'past', slots: [] };
    }
    if (dow === 0 || dow === 1) {
      return { status: 'closed', slots: [] };
    }

    const seed = dateObj.getFullYear() * 372 + (dateObj.getMonth() + 1) * 31 + dateObj.getDate();

    // Ensure near-term upcoming days clearly demonstrate occupied, last-slot, and open states
    let forceFull = false;
    let forceFew = false;
    if (diff === 0) {
      // Today: either full late in the day or 1-2 evening slots
      forceFew = true;
    } else if (diff === 2 || diff === 6 || diff === 11 || diff === 17) {
      forceFull = true;
    } else if (diff === 4 || diff === 9 || diff === 14) {
      forceFew = true;
    } else if (seed % 7 === 0 || seed % 11 === 0) {
      forceFull = true;
    } else if (seed % 5 === 0) {
      forceFew = true;
    }

    if (forceFull) {
      return {
        status: 'full',
        slots: TIME_SLOTS.map(t => ({ time: t, available: false }))
      };
    }

    // Build per-slot occupancy
    const slots = TIME_SLOTS.map((t, idx) => {
      let occupied = ((seed + idx * 5) % 4 === 0);
      if (diff === 0 && idx < 4) occupied = true;
      return { time: t, available: !occupied };
    });

    if (forceFew) {
      // Leave exactly 1 or 2 open slots
      const keepA = (seed % 3) + 2;
      const keepB = (seed % 2 === 0) ? 5 : -1;
      slots.forEach((s, idx) => {
        s.available = idx === keepA || idx === keepB;
      });
    } else {
      // Guarantee at least 3 open slots & at least 1 occupied slot for realism
      const openCount = slots.filter(s => s.available).length;
      if (openCount < 3) {
        slots[1].available = true;
        slots[3].available = true;
        slots[5].available = true;
      }
      if (slots.every(s => s.available)) {
        slots[seed % slots.length].available = false;
      }
    }

    const remaining = slots.filter(s => s.available).length;
    if (remaining === 0) return { status: 'full', slots };
    return {
      status: remaining <= 2 ? 'few' : 'open',
      remaining,
      slots
    };
  }

  function findNextAvailable(startOffset = 1) {
    for (let offset = startOffset; offset <= 45; offset++) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);
      const sched = getDaySchedule(d);
      if (sched.status === 'open' || sched.status === 'few') {
        const firstSlot = sched.slots.find(s => s.available);
        if (firstSlot) {
          return { date: d, key: toDateKey(d), time: firstSlot.time, schedule: sched };
        }
      }
    }
    return null;
  }

  /* ========================================================================
     HELPER CALCULATIONS & LIVE SYNC
     ======================================================================== */
  const getRitual = id => RITUALS.find(r => r.id === id) || RITUALS[0];
  const getAddon = id => ADDONS.find(a => a.id === id);

  function getTotals() {
    const ritual = getRitual(state.selectedRitualId);
    const chosenAddons = [...state.selectedAddons].map(getAddon).filter(Boolean);
    const duration = ritual.duration + chosenAddons.reduce((s, a) => s + a.duration, 0);
    const price = ritual.price + chosenAddons.reduce((s, a) => s + a.price, 0);
    return { ritual, chosenAddons, duration, price };
  }

  function syncSummaries() {
    const { ritual, chosenAddons, duration, price } = getTotals();

    // Header badge (1 ritual + count of addons)
    const badge = document.querySelector('[data-header-badge]');
    if (badge) {
      const count = 1 + chosenAddons.length;
      badge.textContent = String(count);
      badge.hidden = false;
    }

    // Upgrades section live summary
    const sumDur = document.querySelector('[data-summary-duration]');
    const sumRit = document.querySelector('[data-summary-ritual]');
    const sumAdd = document.querySelector('[data-summary-addons-text]');
    const sumPrice = document.querySelector('[data-summary-price]');
    if (sumDur) sumDur.textContent = `${duration} min`;
    if (sumRit) sumRit.textContent = ritual.name;
    if (sumAdd) {
      sumAdd.textContent = chosenAddons.length
        ? `Con mejoras: ${chosenAddons.map(a => a.name).join(' · ')}`
        : 'Sin mejoras agregadas todavía — podés sumar desde la lista';
    }
    if (sumPrice) sumPrice.textContent = formatMoney(price);

    // Booking checkout panel
    const ritualSelect = document.getElementById('aura-booking-ritual');
    if (ritualSelect && ritualSelect.value !== ritual.id) {
      ritualSelect.value = ritual.id;
    }

    const chipsWrap = document.getElementById('aura-checkout-chips');
    if (chipsWrap) {
      chipsWrap.replaceChildren();
      if (!chosenAddons.length) {
        const span = document.createElement('span');
        span.className = 'aura-chip-empty';
        span.textContent = 'Ninguna mejora seleccionada (opcional)';
        chipsWrap.append(span);
      } else {
        chosenAddons.forEach(addon => {
          const chip = document.createElement('span');
          chip.className = 'aura-chip';
          chip.textContent = `${addon.name} (+${formatMoney(addon.price)})`;
          const rm = document.createElement('button');
          rm.type = 'button';
          rm.setAttribute('aria-label', `Quitar mejora ${addon.name}`);
          rm.textContent = '✕';
          rm.addEventListener('click', () => {
            state.selectedAddons.delete(addon.id);
            renderAddons();
            syncSummaries();
          });
          chip.append(rm);
          chipsWrap.append(chip);
        });
      }
    }

    const dtEl = document.getElementById('aura-checkout-datetime');
    if (dtEl) {
      if (state.selectedDateKey && state.selectedTime) {
        dtEl.textContent = `${formatLongDate(state.selectedDateKey)} · ${state.selectedTime} hs`;
      } else if (state.selectedDateKey) {
        dtEl.textContent = `${formatLongDate(state.selectedDateKey)} · Elegí un horario`;
      } else {
        dtEl.textContent = 'Elegí día y hora en el calendario';
      }
    }

    const durOut = document.getElementById('aura-checkout-duration');
    const totOut = document.getElementById('aura-checkout-total');
    if (durOut) durOut.textContent = `${duration} min`;
    if (totOut) totOut.textContent = formatMoney(price);
  }

  /* ========================================================================
     1. RENDER SERVICES GRID + CATEGORY FILTERING + DETAIL DRAWER
     ======================================================================== */
  const servicesGrid = document.getElementById('aura-services-grid');

  function renderServices() {
    if (!servicesGrid) return;
    servicesGrid.replaceChildren();
    const list = state.category === 'all'
      ? RITUALS
      : RITUALS.filter(r => r.category === state.category);

    list.forEach(ritual => {
      const selected = state.selectedRitualId === ritual.id;
      const card = document.createElement('article');
      card.className = `aura-service-card ${selected ? 'is-selected' : ''}`;
      card.dataset.ritualId = ritual.id;

      card.innerHTML = `
        <div class="aura-service-card__media">
          <button type="button" class="aura-service-card__media-btn" data-open-detail="${ritual.id}" aria-label="Ver detalle de ${ritual.name}">
            <img src="${ritual.image}" alt="${ritual.alt}" loading="lazy">
          </button>
          <span class="aura-service-card__pill">${ritual.categoryLabel}</span>
          <span class="aura-service-card__dur">${ritual.duration} min</span>
        </div>
        <div class="aura-service-card__body">
          <div class="aura-service-card__top">
            <h3>
              <button type="button" class="aura-service-card__title-btn" data-open-detail="${ritual.id}">
                ${ritual.name}
              </button>
            </h3>
            <span class="aura-service-card__price">${formatMoney(ritual.price)}</span>
          </div>
          <p class="aura-service-card__desc">${ritual.shortDesc}</p>
          <p class="aura-service-card__focus">${ritual.focus}</p>
          <div class="aura-service-card__actions">
            <button type="button" class="aura-card-select" data-select-ritual="${ritual.id}" aria-pressed="${selected}">
              ${selected ? 'Seleccionado ✓' : 'Elegir ritual'}
            </button>
            <button type="button" class="aura-card-detail" data-open-detail="${ritual.id}">
              Ver detalle
            </button>
          </div>
        </div>
      `;
      servicesGrid.append(card);
    });

    servicesGrid.querySelectorAll('[data-open-detail]').forEach(btn => {
      btn.addEventListener('click', () => openDrawer(btn.dataset.openDetail, btn));
    });
    servicesGrid.querySelectorAll('[data-select-ritual]').forEach(btn => {
      btn.addEventListener('click', () => {
        selectRitual(btn.dataset.selectRitual);
        showToast(`${getRitual(btn.dataset.selectRitual).name} seleccionado.`);
      });
    });
  }

  function selectRitual(id) {
    if (!RITUALS.some(r => r.id === id)) return;
    state.selectedRitualId = id;
    renderServices();
    syncSummaries();
  }

  document.querySelectorAll('.aura-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.category = btn.dataset.cat;
      document.querySelectorAll('.aura-filter-btn').forEach(b => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      renderServices();
    });
  });

  // Ritual Detail Drawer
  const drawerBackdrop = document.getElementById('aura-detail-backdrop');
  const drawerClose = document.getElementById('aura-drawer-close');
  const drawerSelectBtn = document.getElementById('aura-drawer-select');

  function openDrawer(ritualId, triggerEl) {
    const r = getRitual(ritualId);
    if (!r || !drawerBackdrop) return;
    state.drawerRitualId = r.id;
    state.drawerReturnFocus = triggerEl || document.activeElement;

    document.getElementById('aura-drawer-kicker').textContent = `${r.categoryLabel.toUpperCase()} · ${r.duration} MIN`;
    const img = document.getElementById('aura-drawer-img');
    img.src = r.image;
    img.alt = r.alt;
    document.getElementById('aura-drawer-title').textContent = r.name;
    document.getElementById('aura-drawer-price').textContent = formatMoney(r.price);
    document.getElementById('aura-drawer-summary').textContent = r.shortDesc;
    document.getElementById('aura-drawer-ideal').textContent = r.idealFor;

    const stepsEl = document.getElementById('aura-drawer-steps');
    stepsEl.replaceChildren();
    r.steps.forEach(st => {
      const li = document.createElement('li');
      li.textContent = st;
      stepsEl.append(li);
    });

    const benEl = document.getElementById('aura-drawer-benefits');
    benEl.replaceChildren();
    r.benefits.forEach(b => {
      const li = document.createElement('li');
      li.textContent = b;
      benEl.append(li);
    });

    drawerBackdrop.classList.add('is-open');
    drawerBackdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    drawerClose?.focus({ preventScroll: true });
  }

  function closeDrawer() {
    if (!drawerBackdrop) return;
    drawerBackdrop.classList.remove('is-open');
    drawerBackdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (state.drawerReturnFocus && document.contains(state.drawerReturnFocus)) {
      state.drawerReturnFocus.focus({ preventScroll: true });
    }
  }

  drawerClose?.addEventListener('click', closeDrawer);
  drawerBackdrop?.addEventListener('click', e => {
    if (e.target === drawerBackdrop) closeDrawer();
  });
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && drawerBackdrop?.classList.contains('is-open')) {
      closeDrawer();
    }
  });

  drawerSelectBtn?.addEventListener('click', () => {
    if (state.drawerRitualId) {
      selectRitual(state.drawerRitualId);
      closeDrawer();
      document.getElementById('mejoras')?.scrollIntoView({
        behavior: reducedMotion ? 'instant' : 'smooth'
      });
      showToast(`${getRitual(state.drawerRitualId).name} cargado. Podés sumar mejoras opcionales.`);
    }
  });

  /* ========================================================================
     2. RENDER COMBINABLE UPGRADES / MEJORAS
     ======================================================================== */
  const addonsList = document.getElementById('aura-addons-list');

  function renderAddons() {
    if (!addonsList) return;
    addonsList.replaceChildren();

    ADDONS.forEach(addon => {
      const active = state.selectedAddons.has(addon.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `aura-addon-row ${active ? 'is-active' : ''}`;
      btn.setAttribute('aria-pressed', String(active));
      btn.dataset.addonId = addon.id;

      btn.innerHTML = `
        <div>
          <div class="aura-addon-row__title">
            <strong>${addon.name}</strong>
            <span>+${addon.duration} min · +${formatMoney(addon.price)}</span>
          </div>
          <p>${addon.desc}</p>
        </div>
        <span class="aura-addon-toggle">${active ? '✓ Incluido' : '+ Sumar'}</span>
      `;

      btn.addEventListener('click', () => {
        if (state.selectedAddons.has(addon.id)) {
          state.selectedAddons.delete(addon.id);
        } else {
          if (state.selectedAddons.size >= 3) {
            showToast('Podés combinar hasta 3 mejoras por sesión.');
            return;
          }
          state.selectedAddons.add(addon.id);
        }
        renderAddons();
        syncSummaries();
      });

      addonsList.append(btn);
    });
  }

  /* ========================================================================
     3. INTERACTIVE CALENDAR + OCCUPIED DATES + TIME SLOTS + CHECKOUT
     ======================================================================== */
  const calMonthEl = document.getElementById('aura-cal-month');
  const calDaysEl = document.getElementById('aura-cal-days');
  const calPrevBtn = document.getElementById('aura-cal-prev');
  const calNextBtn = document.getElementById('aura-cal-next');
  const calNoticeEl = document.getElementById('aura-cal-notice');
  const slotsDateLabel = document.getElementById('aura-slots-date-label');
  const slotsGridEl = document.getElementById('aura-slots-grid');

  const minMonthIndex = today.getFullYear() * 12 + today.getMonth();
  const maxMonthIndex = minMonthIndex + 2;

  function renderCalendar() {
    if (!calDaysEl || !calMonthEl) return;
    calMonthEl.textContent = `${MONTHS_ES[state.viewMonth]} ${state.viewYear}`;

    const curIdx = state.viewYear * 12 + state.viewMonth;
    if (calPrevBtn) calPrevBtn.disabled = curIdx <= minMonthIndex;
    if (calNextBtn) calNextBtn.disabled = curIdx >= maxMonthIndex;

    calDaysEl.replaceChildren();

    const firstOfMonth = new Date(state.viewYear, state.viewMonth, 1);
    // Monday-first grid offset (0 = Mon ... 6 = Sun)
    const leadingBlanks = (firstOfMonth.getDay() + 6) % 7;
    const daysInMonth = new Date(state.viewYear, state.viewMonth + 1, 0).getDate();

    for (let b = 0; b < leadingBlanks; b++) {
      const empty = document.createElement('span');
      empty.className = 'aura-cal-cell aura-cal-cell--empty';
      empty.setAttribute('aria-hidden', 'true');
      calDaysEl.append(empty);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dateObj = new Date(state.viewYear, state.viewMonth, day);
      const key = toDateKey(dateObj);
      const sched = getDaySchedule(dateObj);
      const isSel = state.selectedDateKey === key;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `aura-cal-cell aura-cal-cell--${sched.status} ${isSel ? 'is-selected' : ''}`;
      btn.dataset.dateKey = key;
      btn.dataset.status = sched.status;

      const statusLabel =
        sched.status === 'open' ? 'Disponible' :
        sched.status === 'few' ? `Últimos ${sched.remaining} horarios` :
        sched.status === 'full' ? 'Completo — sin disponibilidad' :
        sched.status === 'closed' ? 'Cerrado (descanso del estudio)' : 'Fecha pasada';

      btn.setAttribute('aria-label', `${formatLongDate(key)}: ${statusLabel}`);
      btn.setAttribute('aria-pressed', String(isSel));
      btn.title = statusLabel;

      if (sched.status === 'past') {
        btn.disabled = true;
      }

      const numSpan = document.createElement('span');
      numSpan.className = 'aura-cal-num';
      numSpan.textContent = String(day);
      btn.append(numSpan);

      if (sched.status === 'open' || sched.status === 'few' || sched.status === 'full') {
        const dot = document.createElement('span');
        dot.className = `aura-cal-dot aura-cal-dot--${sched.status}`;
        dot.setAttribute('aria-hidden', 'true');
        btn.append(dot);
      }

      btn.addEventListener('click', () => handleDateClick(dateObj, key, sched));
      calDaysEl.append(btn);
    }
  }

  function handleDateClick(dateObj, key, sched) {
    if (sched.status === 'past') return;
    if (sched.status === 'closed') {
      if (calNoticeEl) {
        calNoticeEl.textContent = `${formatLongDate(key)}: los domingos y lunes el estudio permanece en pausa. Elegí un día de martes a sábado.`;
      }
      return;
    }
    if (sched.status === 'full') {
      const offset = Math.max(1, diffDaysFromToday(dateObj) + 1);
      const nextAfter = findNextAvailable(offset);
      if (calNoticeEl) {
        calNoticeEl.textContent = nextAfter
          ? `El ${formatLongDate(key)} ya está completo. El próximo turno libre es el ${formatLongDate(nextAfter.key)} a las ${nextAfter.time} hs.`
          : `El ${formatLongDate(key)} ya está completo. Probá otra fecha disponible.`;
      }
      return;
    }

    if (calNoticeEl) calNoticeEl.textContent = '';
    state.selectedDateKey = key;
    const firstOpen = sched.slots.find(s => s.available);
    state.selectedTime = firstOpen ? firstOpen.time : null;
    renderCalendar();
    renderSlots();
    syncSummaries();
  }

  function renderSlots() {
    if (!slotsGridEl || !slotsDateLabel) return;
    slotsGridEl.replaceChildren();

    if (!state.selectedDateKey) {
      slotsDateLabel.textContent = 'Seleccioná una fecha libre';
      return;
    }

    const d = parseDateKey(state.selectedDateKey);
    const sched = getDaySchedule(d);
    const openCount = sched.slots.filter(s => s.available).length;
    slotsDateLabel.textContent = `${formatLongDate(state.selectedDateKey)} · ${openCount} ${openCount === 1 ? 'horario libre' : 'horarios libres'}`;

    sched.slots.forEach(slot => {
      const isSel = slot.available && state.selectedTime === slot.time;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `aura-slot-btn ${slot.available ? '' : 'is-occupied'} ${isSel ? 'is-selected' : ''}`;
      btn.disabled = !slot.available;
      btn.setAttribute('aria-pressed', String(isSel));
      btn.innerHTML = `
        <span>${slot.time}</span>
        <small>${slot.available ? 'Libre' : 'Ocupado'}</small>
      `;

      if (slot.available) {
        btn.addEventListener('click', () => {
          state.selectedTime = slot.time;
          renderSlots();
          syncSummaries();
        });
      }
      slotsGridEl.append(btn);
    });
  }

  calPrevBtn?.addEventListener('click', () => {
    const idx = state.viewYear * 12 + state.viewMonth - 1;
    if (idx < minMonthIndex) return;
    state.viewYear = Math.floor(idx / 12);
    state.viewMonth = idx % 12;
    renderCalendar();
  });

  calNextBtn?.addEventListener('click', () => {
    const idx = state.viewYear * 12 + state.viewMonth + 1;
    if (idx > maxMonthIndex) return;
    state.viewYear = Math.floor(idx / 12);
    state.viewMonth = idx % 12;
    renderCalendar();
  });

  // Populate booking ritual select
  const bookingRitualSelect = document.getElementById('aura-booking-ritual');
  if (bookingRitualSelect) {
    RITUALS.forEach(r => {
      const opt = document.createElement('option');
      opt.value = r.id;
      opt.textContent = `${r.name} · ${r.duration} min · ${formatMoney(r.price)}`;
      bookingRitualSelect.append(opt);
    });
    bookingRitualSelect.addEventListener('change', () => {
      selectRitual(bookingRitualSelect.value);
    });
  }

  // Initialize nearest available date + hero & agenda recommendation banners
  const nextAvail = findNextAvailable(1);
  if (nextAvail) {
    state.viewYear = nextAvail.date.getFullYear();
    state.viewMonth = nextAvail.date.getMonth();
    state.selectedDateKey = nextAvail.key;
    state.selectedTime = nextAvail.time;

    const heroNextEl = document.querySelector('[data-hero-next-slot]');
    if (heroNextEl) {
      heroNextEl.textContent = `Próximo turno disponible: ${formatLongDate(nextAvail.key)} · ${nextAvail.time} hs`;
    }
    const smartRecEl = document.querySelector('[data-smart-recommendation]');
    if (smartRecEl) {
      smartRecEl.innerHTML = `Te sugerimos agendar para el <strong>${formatLongDate(nextAvail.key)} a las ${nextAvail.time} hs</strong> — o elegí cualquier día disponible en el calendario.`;
    }
  }

  document.querySelector('[data-pick-next-available]')?.addEventListener('click', () => {
    const next = findNextAvailable(1);
    if (!next) return;
    state.viewYear = next.date.getFullYear();
    state.viewMonth = next.date.getMonth();
    state.selectedDateKey = next.key;
    state.selectedTime = next.time;
    if (calNoticeEl) calNoticeEl.textContent = '';
    renderCalendar();
    renderSlots();
    syncSummaries();
    showToast(`Cargamos el próximo turno libre: ${formatLongDate(next.key)} · ${next.time} hs.`);
  });

  // Booking form submit -> Confirmation card
  const bookingForm = document.getElementById('aura-booking-form');
  const bookingError = document.getElementById('aura-booking-error');
  const bookingConfirm = document.getElementById('aura-booking-confirm');

  bookingForm?.addEventListener('submit', e => {
    e.preventDefault();
    const guestName = document.getElementById('aura-guest-name')?.value.trim() || '';
    const intensity = document.getElementById('aura-guest-pref')?.value || 'Media equilibrada';
    const note = document.getElementById('aura-guest-note')?.value.trim() || '';

    if (!state.selectedDateKey || !state.selectedTime) {
      bookingError.textContent = 'Elegí una fecha y un horario disponible en el calendario.';
      bookingError.hidden = false;
      return;
    }
    if (!guestName) {
      bookingError.textContent = 'Escribí tu nombre para completar el resumen de prueba.';
      bookingError.hidden = false;
      document.getElementById('aura-guest-name')?.focus();
      return;
    }

    bookingError.hidden = true;
    const { ritual, chosenAddons, duration, price } = getTotals();
    const code = `AURA-${String(Math.floor(1000 + Math.random() * 9000))}`;

    bookingConfirm.querySelector('[data-confirm-code]').textContent = code;
    const dl = bookingConfirm.querySelector('[data-confirm-details]');
    dl.innerHTML = `
      <div><dt>Nombre</dt><dd>${escapeHtml(guestName)}</dd></div>
      <div><dt>Ritual</dt><dd>${escapeHtml(ritual.name)}</dd></div>
      <div><dt>Mejoras</dt><dd>${chosenAddons.length ? escapeHtml(chosenAddons.map(a => a.name).join(', ')) : 'Ninguna'}</dd></div>
      <div><dt>Fecha y hora</dt><dd>${escapeHtml(formatLongDate(state.selectedDateKey))} · ${escapeHtml(state.selectedTime)} hs</dd></div>
      <div><dt>Duración estimada</dt><dd>${duration} min</dd></div>
      <div><dt>Intensidad</dt><dd>${escapeHtml(intensity)}</dd></div>
      ${note ? `<div><dt>Nota</dt><dd>${escapeHtml(note)}</dd></div>` : ''}
      <div><dt>Total ilustrativo</dt><dd>${formatMoney(price)}</dd></div>
    `;

    bookingForm.hidden = true;
    bookingConfirm.hidden = false;
    showToast('Resumen de solicitud de prueba generado.');
  });

  document.getElementById('aura-confirm-edit')?.addEventListener('click', () => {
    bookingConfirm.hidden = true;
    bookingForm.hidden = false;
  });

  /* ========================================================================
     4. CONSULTATIONS HUB: INTERACTIVE GUIDE + DIRECT FORM + FAQ ACCORDION
     ======================================================================== */
  const GUIDE_MATRIX = {
    'glow|short': {
      ritualId: 'facial-luminosidad',
      addonId: 'gua-sha',
      why: 'En una hora devuelve luminosidad pareja, afloja gestos tensos del rostro y deja la piel hidratada sin enrojecimiento.'
    },
    'glow|long': {
      ritualId: 'ritual-completo',
      addonId: 'velo-colageno',
      why: 'Combina descanso corporal previo con un protocolo facial luminoso potenciado por velo de colágeno y ácido hialurónico.'
    },
    'tension|short': {
      ritualId: 'masaje-pausa',
      addonId: 'piedras-calientes',
      why: 'Se enfoca directo en cuello, hombros y espalda alta con aceite tibio y el refuerzo de piedras volcánicas de basalto.'
    },
    'tension|long': {
      ritualId: 'masaje-piedras',
      addonId: 'craneofacial',
      why: 'Trabajo descontracturante profundo con calor de basalto más un cierre craneofacial y plantar para soltar toda la carga.'
    },
    'sensitive|short': {
      ritualId: 'facial-calma',
      addonId: 'gua-sha',
      why: 'Protocolo sin fragancias sintéticas con compresas de manzanilla y drenaje frío de cuarzo para bajar rojeces al instante.'
    },
    'sensitive|long': {
      ritualId: 'facial-calma',
      addonId: 'craneofacial',
      why: 'Cuida la barrera sensible sin sobreestimular la piel y suma 20 minutos de masaje craneofacial y reflexología.'
    },
    'reset|short': {
      ritualId: 'masaje-pausa',
      addonId: 'aromaterapia',
      why: 'Una pausa sensorial ágil pero reparadora: respiración guiada, blend botánico personalizado y masaje lento envolvente.'
    },
    'reset|long': {
      ritualId: 'ritual-completo',
      addonId: 'aromaterapia',
      why: 'Nuestra experiencia integral de 95 minutos con infusión de bienvenida, masaje corporal, facial y aromaterapia a medida.'
    }
  };

  function getGuideRec() {
    const rec = GUIDE_MATRIX[`${state.guideGoal}|${state.guideTime}`] || GUIDE_MATRIX['glow|short'];
    return {
      ritual: getRitual(rec.ritualId),
      addon: getAddon(rec.addonId),
      why: rec.why
    };
  }

  function renderGuideResult() {
    const { ritual, addon, why } = getGuideRec();
    const totalDur = ritual.duration + addon.duration;
    const totalPrice = ritual.price + addon.price;

    document.querySelector('[data-guide-ritual-name]').textContent = ritual.name;
    document.querySelector('[data-guide-ritual-meta]').textContent =
      `${totalDur} min totales · ${formatMoney(totalPrice)} (ritual + mejora sugerida)`;
    document.querySelector('[data-guide-ritual-why]').textContent = why;
    document.querySelector('[data-guide-addon-pill]').textContent =
      `Mejora sugerida: ${addon.name} (+${addon.duration} min · +${formatMoney(addon.price)})`;
  }

  document.querySelectorAll('[data-guide-goal]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.guideGoal = btn.dataset.guideGoal;
      document.querySelectorAll('[data-guide-goal]').forEach(b => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      renderGuideResult();
    });
  });

  document.querySelectorAll('[data-guide-time]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.guideTime = btn.dataset.guideTime;
      document.querySelectorAll('[data-guide-time]').forEach(b => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      renderGuideResult();
    });
  });

  document.getElementById('aura-guide-apply')?.addEventListener('click', () => {
    const { ritual, addon } = getGuideRec();
    state.selectedRitualId = ritual.id;
    state.selectedAddons = new Set([addon.id]);
    renderServices();
    renderAddons();
    syncSummaries();
    bookingConfirm.hidden = true;
    bookingForm.hidden = false;
    document.getElementById('agenda')?.scrollIntoView({
      behavior: reducedMotion ? 'instant' : 'smooth'
    });
    showToast(`Cargamos ${ritual.name} + ${addon.name} en tu agenda.`);
  });

  document.getElementById('aura-guide-detail')?.addEventListener('click', e => {
    const { ritual } = getGuideRec();
    openDrawer(ritual.id, e.currentTarget);
  });

  // Direct Consultation Form
  document.querySelectorAll('[data-consult-topic]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.consultTopic = btn.dataset.consultTopic;
      document.querySelectorAll('[data-consult-topic]').forEach(b => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
    });
  });

  const consultForm = document.getElementById('aura-consult-form');
  const consultError = document.getElementById('aura-consult-error');
  const consultOutput = document.getElementById('aura-consult-output');

  consultForm?.addEventListener('submit', e => {
    e.preventDefault();
    const cname = document.getElementById('aura-consult-name')?.value.trim() || '';
    const channel = document.getElementById('aura-consult-channel')?.value || 'WhatsApp';
    const message = document.getElementById('aura-consult-msg')?.value.trim() || '';

    if (!cname || !message) {
      consultError.textContent = 'Completá tu nombre y contanos brevemente tu consulta para probar el envío.';
      consultError.hidden = false;
      return;
    }

    consultError.hidden = true;
    consultOutput.innerHTML = `
      <strong>Gracias, ${escapeHtml(cname)}.</strong> Recibimos tu consulta ilustrativa sobre <em>${escapeHtml(state.consultTopic)}</em>. En una web real de Aura recibirías respuesta personalizada por <strong>${escapeHtml(channel)}</strong> en el correr del día (esta es una demostración: no se enviaron datos).
    `;
    consultForm.reset();
    showToast('Consulta de prueba recibida.');
  });

  // FAQ Smooth Accordions
  document.querySelectorAll('.aura-faq-trigger').forEach(trigger => {
    trigger.addEventListener('click', () => {
      const expanded = trigger.getAttribute('aria-expanded') === 'true';
      const panel = trigger.nextElementSibling;
      trigger.setAttribute('aria-expanded', String(!expanded));
      panel?.classList.toggle('is-open', !expanded);
    });
  });

  /* ========================================================================
     5. SUBTLE SCROLL REVEAL & SANCTUARY / HERO PARALLAX
     ======================================================================== */
  const revealEls = [...document.querySelectorAll('.aura-reveal')];
  if (reducedMotion || !('IntersectionObserver' in window)) {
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
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    revealEls.forEach(el => io.observe(el));
  }

  const sanctuaryMedia = document.querySelector('[data-sanctuary-reveal]');
  const heroFrameImg = document.querySelector('[data-hero-parallax] img');

  if (!reducedMotion && (sanctuaryMedia || heroFrameImg)) {
    let rafQueued = false;
    const onScroll = () => {
      rafQueued = false;
      if (sanctuaryMedia) {
        const r = sanctuaryMedia.getBoundingClientRect();
        const prog = Math.max(0, Math.min(1, (window.innerHeight - r.top) / (window.innerHeight * 0.88)));
        sanctuaryMedia.style.setProperty('--reveal', prog.toFixed(4));
      }
      if (heroFrameImg && window.scrollY < window.innerHeight * 1.2) {
        const shift = Math.min(28, window.scrollY * 0.045);
        heroFrameImg.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0) scale(1.04)`;
      }
    };
    window.addEventListener(
      'scroll',
      () => {
        if (!rafQueued) {
          rafQueued = true;
          requestAnimationFrame(onScroll);
        }
      },
      { passive: true }
    );
    onScroll();
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ========================================================================
     INITIAL RENDER
     ======================================================================== */
  renderServices();
  renderAddons();
  renderCalendar();
  renderSlots();
  renderGuideResult();
  syncSummaries();
})();
