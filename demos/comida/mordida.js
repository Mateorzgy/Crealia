(() => {
  'use strict';

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hasGSAP = () => typeof window.gsap !== 'undefined' && !motionQuery.matches;
  const clamp = (n, min = 0, max = 1) => Math.max(min, Math.min(max, n));
  const formatMoney = (n) => '$ ' + Number(n).toLocaleString('es-UY');

  /* ========================================================================
     1. SCROLL-DRIVEN 64-FRAME TRANSPARENT BURGER + PROMO POSTER DECK
     ======================================================================== */
  const scene = document.querySelector('.burger-build');
  if (scene) {
    const stage = scene.querySelector('.burger-build-sticky');
    const canvas = scene.querySelector('canvas');
    const ctx = canvas ? canvas.getContext('2d') : null;
    const posterImg = scene.querySelector('.film-poster');
    const floorShadow = scene.querySelector('.burger-floor-shadow');
    const stories = [...scene.querySelectorAll('[data-story]')];
    const posterCards = [...scene.querySelectorAll('[data-poster]')];
    const stepTabs = [...scene.querySelectorAll('[data-promo-step]')];
    const chapterNumEl = scene.querySelector('[data-chapter-num]');
    const chapterTagEl = scene.querySelector('[data-chapter-tag]');
    const layerBadgeEl = scene.querySelector('[data-layer-badge]');
    const layerNameEl = scene.querySelector('[data-layer-name]');

    const TOTAL_FRAMES = Number(canvas?.dataset.frameCount || 64);
    const frames = new Array(TOTAL_FRAMES);

    const CHAPTER_META = [
      { num: '01 / 04', tag: 'OFERTA 2×1' },
      { num: '02 / 04', tag: 'COMBO WEB' },
      { num: '03 / 04', tag: 'COLECCIÓN' },
      { num: '04 / 04', tag: 'ENVÍO EXPRESS' }
    ];

    const LAYER_STEPS = [
      { until: 0.14, badge: 'CAPA 1/6', name: 'Pan brioche dorado + salsa de la casa' },
      { until: 0.30, badge: 'CAPA 2/6', name: 'Medallón jugoso sellado a la plancha' },
      { until: 0.48, badge: 'CAPA 3/6', name: 'Cheddar fundido + panceta crocante' },
      { until: 0.66, badge: 'CAPA 4/6', name: 'Pepinos encurtidos + tomate fresco' },
      { until: 0.84, badge: 'CAPA 5/6', name: 'Lechuga fresca + lluvia de ketchup' },
      { until: 1.01, badge: 'CAPA 6/6', name: 'Pan de sésamo y lista para morder' }
    ];

    let targetProgress = 0;
    let smoothProgress = 0;
    let activeChapter = -1;
    let lastFrame = -1;
    let lastLayerIdx = -1;
    let loadingStarted = false;
    let rafId = 0;

    function paintFrame(p) {
      if (motionQuery.matches || !ctx || !canvas) return;
      const wanted = Math.round(clamp(p) * (TOTAL_FRAMES - 1));
      let idx = wanted;
      if (!frames[idx]) {
        idx = frames.reduce((best, img, i) => {
          if (!img) return best;
          if (best < 0) return i;
          return Math.abs(i - wanted) < Math.abs(best - wanted) ? i : best;
        }, -1);
      }
      if (idx < 0 || idx === lastFrame) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(frames[idx], 0, 0, canvas.width, canvas.height);
      lastFrame = idx;
      canvas.hidden = false;
      if (posterImg) posterImg.hidden = true;
      canvas.dataset.frame = String(idx);

      if (floorShadow) {
        const scale = 0.72 + clamp(p) * 0.32;
        floorShadow.style.transform = `translateX(-50%) scale(${scale.toFixed(3)})`;
      }
    }

    function updateLayerLabel(p) {
      const idx = LAYER_STEPS.findIndex((s) => p <= s.until);
      const safeIdx = idx < 0 ? LAYER_STEPS.length - 1 : idx;
      if (safeIdx === lastLayerIdx) return;
      lastLayerIdx = safeIdx;
      const step = LAYER_STEPS[safeIdx];
      if (layerBadgeEl) layerBadgeEl.textContent = step.badge;
      if (layerNameEl) layerNameEl.textContent = step.name;
    }

    function setChapter(next) {
      if (next === activeChapter && !motionQuery.matches) return;
      activeChapter = next;
      stage.dataset.chapter = String(activeChapter);

      stories.forEach((story, i) => {
        const show = motionQuery.matches || i === activeChapter;
        story.hidden = !show;
        if (show && !motionQuery.matches && hasGSAP()) {
          window.gsap.fromTo(
            story,
            { opacity: 0, y: 18 },
            { opacity: 1, y: 0, duration: 0.34, ease: 'power3.out', overwrite: true }
          );
        }
      });

      posterCards.forEach((card, i) => {
        card.classList.toggle('is-active', i === activeChapter);
      });

      stepTabs.forEach((tab, i) => {
        tab.setAttribute('aria-pressed', String(i === activeChapter));
      });

      const meta = CHAPTER_META[activeChapter] || CHAPTER_META[0];
      if (chapterNumEl) chapterNumEl.textContent = meta.num;
      if (chapterTagEl) chapterTagEl.textContent = meta.tag;
    }

    async function loadFrames() {
      if (loadingStarted || motionQuery.matches) return;
      loadingStarted = true;

      // Keyframes first for instant scrubbing across all 4 chapters, then fill gaps
      const seeds = [0, 8, 16, 24, 32, 40, 48, 56, TOTAL_FRAMES - 1];
      const all = Array.from({ length: TOTAL_FRAMES }, (_, i) => i);
      const queue = [...new Set([...seeds, ...all])].filter((n) => n >= 0 && n < TOTAL_FRAMES);

      async function worker() {
        while (queue.length) {
          const i = queue.shift();
          const img = new Image();
          img.decoding = 'async';
          img.src = `../assets/mordida-scroll/${String(i).padStart(3, '0')}.webp`;
          try {
            await img.decode();
            frames[i] = img;
            paintFrame(smoothProgress);
          } catch {
            // Keep nearest decoded frame or fallback poster
          }
        }
      }

      await Promise.all(Array.from({ length: 4 }, worker));
    }

    function readScrollProgress() {
      const scrollable = Math.max(1, scene.offsetHeight - stage.offsetHeight);
      return clamp(-scene.getBoundingClientRect().top / scrollable);
    }

    function tick() {
      rafId = 0;
      targetProgress = readScrollProgress();

      if (motionQuery.matches) {
        smoothProgress = targetProgress;
      } else {
        const diff = targetProgress - smoothProgress;
        smoothProgress = Math.abs(diff) < 0.0015 ? targetProgress : smoothProgress + diff * 0.22;
      }

      const chapter = Math.min(3, Math.floor(targetProgress * 4));
      setChapter(chapter);
      updateLayerLabel(smoothProgress);
      stage.style.setProperty('--progress', smoothProgress.toFixed(4));
      paintFrame(smoothProgress);

      if (!motionQuery.matches && Math.abs(targetProgress - smoothProgress) >= 0.0015) {
        rafId = requestAnimationFrame(tick);
      }
    }

    function scheduleTick() {
      if (!rafId) rafId = requestAnimationFrame(tick);
    }

    stepTabs.forEach((tab, i) => {
      tab.addEventListener('click', () => {
        const range = Math.max(1, scene.offsetHeight - stage.offsetHeight);
        const targetY = window.scrollY + scene.getBoundingClientRect().top + range * (i / 4 + 0.04);
        window.scrollTo({
          top: targetY,
          behavior: motionQuery.matches ? 'instant' : 'smooth'
        });
      });
    });

    motionQuery.addEventListener('change', () => {
      if (canvas && posterImg) {
        canvas.hidden = motionQuery.matches || lastFrame < 0;
        posterImg.hidden = !motionQuery.matches && lastFrame >= 0;
      }
      activeChapter = -1;
      loadFrames();
      scheduleTick();
    });

    window.addEventListener('scroll', scheduleTick, { passive: true });
    window.addEventListener('resize', scheduleTick);

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            loadFrames();
            io.disconnect();
          }
        },
        { rootMargin: '700px' }
      );
      io.observe(scene);
    } else {
      loadFrames();
    }

    document.documentElement.classList.add('mordida-ready');
    tick();
  }

  /* ========================================================================
     2. MENU DATA, FILTERS, KINETIC LETTER-POP MODAL & SHOPPING CART
     ======================================================================== */
  const dataEl = document.getElementById('menu-data');
  if (!dataEl) return;

  const menu = JSON.parse(dataEl.textContent);
  const cart = new Map();

  // Toast helper
  const toastEl = document.querySelector('.toast');
  let toastTimer = 0;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove('visible'), 2800);
  }

  // Menu board category filters
  const menuBoard = document.querySelector('.menu-board');
  const filterBtns = [...document.querySelectorAll('[data-menu-filter]')];
  const boardGroups = [...document.querySelectorAll('[data-board-group]')];

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.menuFilter;
      filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      if (menuBoard) menuBoard.dataset.activeFilter = cat;

      boardGroups.forEach((group) => {
        const show = cat === 'Todo' || group.dataset.boardGroup === cat;
        group.hidden = !show;
        if (show && hasGSAP()) {
          window.gsap.fromTo(
            group,
            { opacity: 0, y: 16 },
            { opacity: 1, y: 0, duration: 0.32, ease: 'power3.out', overwrite: true }
          );
        }
      });
    });
  });

  /* ========================================================================
     3. KINETIC "SALIDA DE LAS LETRAS" MODAL SHOWCASE
     ======================================================================== */
  const backdrop = document.getElementById('mordida-modal');
  const modalCard = backdrop?.querySelector('.mordida-modal-card');
  const burstRays = backdrop?.querySelector('.modal-burst-rays');
  const mediaPane = backdrop?.querySelector('.modal-media-pane');
  const photoEl = backdrop?.querySelector('[data-modal-photo]');
  const catBadgeEl = backdrop?.querySelector('[data-modal-category]');
  const promoBadgeEl = backdrop?.querySelector('[data-modal-badge]');
  const eyebrowEl = backdrop?.querySelector('[data-modal-eyebrow]');
  const titleEl = backdrop?.querySelector('[data-modal-title]');
  const descEl = backdrop?.querySelector('[data-modal-desc]');
  const tagsEl = backdrop?.querySelector('[data-modal-tags]');
  const lessBtn = backdrop?.querySelector('[data-less]');
  const moreBtn = backdrop?.querySelector('[data-more]');
  const qtyOut = backdrop?.querySelector('[data-qty-output]');
  const oldPriceEl = backdrop?.querySelector('[data-modal-old]');
  const totalPriceEl = backdrop?.querySelector('[data-modal-price]');
  const confirmBtn = backdrop?.querySelector('[data-confirm]');
  const closeBtns = backdrop ? [...backdrop.querySelectorAll('[data-modal-close]')] : [];

  let activeItemIdx = 0;
  let activeQty = 1;
  let lastTriggerEl = null;
  let lastOriginRect = null;
  let isAnimatingClose = false;
  let activeFlightEl = null;

  function clearFlightEl() {
    if (activeFlightEl) {
      activeFlightEl.remove();
      activeFlightEl = null;
    }
  }

  function updateModalPricing() {
    const item = menu[activeItemIdx];
    if (!item) return;
    if (qtyOut) qtyOut.textContent = String(activeQty);
    if (totalPriceEl) totalPriceEl.textContent = formatMoney(item.price * activeQty);
    if (oldPriceEl) {
      if (item.old) {
        oldPriceEl.hidden = false;
        oldPriceEl.textContent = formatMoney(item.old * activeQty);
      } else {
        oldPriceEl.hidden = true;
      }
    }
    if (lessBtn) lessBtn.disabled = activeQty <= 1;
    if (moreBtn) moreBtn.disabled = activeQty >= 10;
    if (confirmBtn) {
      confirmBtn.textContent = `Sumar al pedido · ${formatMoney(item.price * activeQty)} →`;
    }
  }

  function getLetterOriginEl(trigger) {
    if (!trigger) return null;
    return (
      trigger.querySelector('.item-title') ||
      trigger.querySelector('.sticker-label') ||
      trigger.closest('.promo-story')?.querySelector('h2') ||
      trigger
    );
  }

  function openItemModal(index, trigger) {
    const item = menu[index];
    if (!item || !backdrop || !modalCard) return;

    isAnimatingClose = false;
    clearFlightEl();
    activeItemIdx = index;
    activeQty = 1;
    lastTriggerEl = trigger || null;

    const originEl = getLetterOriginEl(trigger);
    const originRect = originEl ? originEl.getBoundingClientRect() : null;
    lastOriginRect = originRect;

    // Populate modal fields
    if (photoEl) {
      photoEl.src = item.image;
      photoEl.alt = `Imagen ilustrativa de ${item.name}`;
    }
    if (mediaPane) {
      mediaPane.classList.toggle('is-poster', Boolean(item.isPoster));
    }
    if (catBadgeEl) catBadgeEl.textContent = item.category.toUpperCase();
    if (promoBadgeEl) {
      if (item.badge) {
        promoBadgeEl.hidden = false;
        promoBadgeEl.textContent = item.badge;
      } else {
        promoBadgeEl.hidden = true;
      }
    }
    if (eyebrowEl) {
      eyebrowEl.textContent = item.category === 'Promos' ? 'PROMO EXCLUSIVA WEB' : `LA CARTA · ${item.category.toUpperCase()}`;
    }
    if (titleEl) titleEl.textContent = item.name;
    if (descEl) descEl.textContent = item.description;

    if (tagsEl) {
      tagsEl.replaceChildren();
      (item.tags || []).forEach((tag) => {
        const li = document.createElement('li');
        li.textContent = tag;
        tagsEl.append(li);
      });
    }

    updateModalPricing();

    // Reveal modal shell so we can measure target rects accurately
    backdrop.hidden = false;
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');

    if (hasGSAP()) {
      window.gsap.killTweensOf([backdrop, modalCard, burstRays, titleEl]);
      window.gsap.set(modalCard, { clearProps: 'transform,opacity' });
      window.gsap.set(titleEl, { clearProps: 'opacity,transform' });

      const cardRect = modalCard.getBoundingClientRect();
      const titleRect = titleEl.getBoundingClientRect();

      // Calculate exact delta from clicked menu letters to modal center
      const startCx = originRect ? originRect.left + originRect.width / 2 : window.innerWidth / 2;
      const startCy = originRect ? originRect.top + originRect.height / 2 : window.innerHeight / 2;
      const cardCx = cardRect.left + cardRect.width / 2;
      const cardCy = cardRect.top + cardRect.height / 2;
      const dx = startCx - cardCx;
      const dy = startCy - cardCy;

      // Set radial burst origin right behind the clicked letters
      if (burstRays) {
        burstRays.style.setProperty('--burst-x', `${(startCx / window.innerWidth) * 100}%`);
        burstRays.style.setProperty('--burst-y', `${(startCy / window.innerHeight) * 100}%`);
        window.gsap.fromTo(
          burstRays,
          { opacity: 0.95, scale: 0.3 },
          { opacity: 0, scale: 1.55, duration: 0.62, ease: 'power2.out' }
        );
      }

      // Backdrop fade
      window.gsap.fromTo(
        backdrop,
        { backgroundColor: 'rgba(21, 19, 17, 0)' },
        { backgroundColor: 'rgba(21, 19, 17, 0.8)', duration: 0.34, ease: 'power2.out' }
      );

      // Modal card erupts OUT of the clicked letters toward the viewer!
      const tilt = dx >= 0 ? 4 : -4;
      window.gsap.fromTo(
        modalCard,
        { x: dx, y: dy, scale: 0.14, rotation: tilt, opacity: 0 },
        {
          x: 0,
          y: 0,
          scale: 1,
          rotation: 0,
          opacity: 1,
          duration: 0.5,
          ease: 'back.out(1.22)'
        }
      );

      // Kinetic flying letter clone lifting directly off the clicked word and landing in #dish-title!
      if (originRect && titleRect.width > 0) {
        const flight = document.createElement('span');
        flight.className = 'kinetic-title-flight';
        flight.textContent = item.name;
        const baseFontSize = Math.max(18, Math.min(30, originRect.height * 0.85));
        flight.style.fontSize = `${baseFontSize}px`;
        flight.style.left = `${originRect.left}px`;
        flight.style.top = `${originRect.top}px`;
        document.body.append(flight);
        activeFlightEl = flight;

        const flightRect = flight.getBoundingClientRect();
        const fx = (titleRect.left + titleRect.width * 0.42) - (flightRect.left + flightRect.width / 2);
        const fy = (titleRect.top + titleRect.height / 2) - (flightRect.top + flightRect.height / 2);
        const scaleTarget = Math.min(1.55, Math.max(1.1, titleRect.height / Math.max(18, flightRect.height)));

        window.gsap.set(titleEl, { opacity: 0 });

        const tl = window.gsap.timeline({
          onComplete: () => {
            clearFlightEl();
            window.gsap.set(titleEl, { opacity: 1 });
          }
        });

        tl.fromTo(
          flight,
          { x: 0, y: 0, scale: 0.96, rotation: -2, opacity: 1 },
          {
            x: fx,
            y: fy,
            scale: scaleTarget,
            rotation: 0,
            duration: 0.44,
            ease: 'expo.out'
          }
        )
        .to(
          titleEl,
          { opacity: 1, duration: 0.14, ease: 'power1.out' },
          '-=0.14'
        )
        .to(
          flight,
          { opacity: 0, scale: scaleTarget * 1.06, duration: 0.14, ease: 'power1.in' },
          '-=0.14'
        );
      }

      // Stagger detail elements inside the erupted card
      const staggerTargets = [
        eyebrowEl,
        descEl,
        ...tagsEl.children,
        backdrop.querySelector('.modal-order-bar'),
        confirmBtn
      ].filter(Boolean);

      window.gsap.fromTo(
        staggerTargets,
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.34,
          stagger: 0.035,
          delay: 0.14,
          ease: 'power3.out',
          overwrite: true
        }
      );
    }

    modalCard.focus({ preventScroll: true });
  }

  function closeItemModal() {
    if (!backdrop || backdrop.hidden || isAnimatingClose) return;
    clearFlightEl();

    const finishClose = () => {
      backdrop.hidden = true;
      backdrop.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
      isAnimatingClose = false;
      if (hasGSAP()) {
        window.gsap.set(modalCard, { clearProps: 'transform,opacity' });
      }
      lastTriggerEl?.focus({ preventScroll: true });
    };

    if (hasGSAP()) {
      isAnimatingClose = true;
      const originEl = getLetterOriginEl(lastTriggerEl);
      const rect = originEl ? originEl.getBoundingClientRect() : lastOriginRect;
      const cardRect = modalCard.getBoundingClientRect();
      const dx = rect ? (rect.left + rect.width / 2) - (cardRect.left + cardRect.width / 2) : 0;
      const dy = rect ? (rect.top + rect.height / 2) - (cardRect.top + cardRect.height / 2) : 24;

      window.gsap.to(backdrop, {
        backgroundColor: 'rgba(21, 19, 17, 0)',
        duration: 0.24,
        ease: 'power2.in'
      });

      window.gsap.to(modalCard, {
        x: dx,
        y: dy,
        scale: 0.15,
        rotation: dx >= 0 ? 3 : -3,
        opacity: 0,
        duration: 0.26,
        ease: 'power3.in',
        onComplete: finishClose
      });
    } else {
      finishClose();
    }
  }

  // Modal controls
  lessBtn?.addEventListener('click', () => {
    activeQty = Math.max(1, activeQty - 1);
    updateModalPricing();
  });

  moreBtn?.addEventListener('click', () => {
    activeQty = Math.min(10, activeQty + 1);
    updateModalPricing();
  });

  closeBtns.forEach((b) => b.addEventListener('click', closeItemModal));

  backdrop?.addEventListener('click', (e) => {
    if (e.target === backdrop) closeItemModal();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && backdrop && !backdrop.hidden) {
      e.preventDefault();
      closeItemModal();
    }
  });

  // Bind every menu item / promo trigger across the page
  document.querySelectorAll('[data-menu-item]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.menuItem);
      if (!Number.isNaN(idx) && menu[idx]) {
        openItemModal(idx, btn);
      }
    });
  });

  /* ========================================================================
     4. CART / COMANDA TICKET & FLOATING DOCK
     ======================================================================== */
  const basket = document.querySelector('[data-basket]');
  const itemsList = basket?.querySelector('[data-items]');
  const totalEl = basket?.querySelector('[data-total]');
  const ticketCountEl = basket?.querySelector('[data-ticket-count]');
  const orderOutputEl = basket?.querySelector('[data-order-output]');
  const summaryBtn = basket?.querySelector('[data-summary]');
  const clearCartBtn = basket?.querySelector('[data-clear-cart]');
  const headerBadge = document.querySelector('[data-header-count]');
  const orderDock = document.querySelector('[data-order-dock]');
  const dockLabel = document.querySelector('[data-dock-label]');

  function renderCart() {
    if (!itemsList) return;
    itemsList.replaceChildren();
    let total = 0;
    let count = 0;

    cart.forEach((qty, idx) => {
      const item = menu[idx];
      if (!item) return;
      total += item.price * qty;
      count += qty;

      const li = document.createElement('li');
      const meta = document.createElement('div');
      meta.className = 'ticket-item-meta';

      const nameEl = document.createElement('strong');
      nameEl.textContent = `${qty} × ${item.name}`;

      const subEl = document.createElement('small');
      subEl.textContent = `${item.category} · ${formatMoney(item.price * qty)}`;

      meta.append(nameEl, subEl);

      const controls = document.createElement('div');
      controls.className = 'ticket-item-controls';

      const minus = document.createElement('button');
      minus.type = 'button';
      minus.className = 'ticket-mini-btn';
      minus.textContent = '−';
      minus.setAttribute('aria-label', `Quitar una unidad de ${item.name}`);
      minus.addEventListener('click', () => {
        if (qty > 1) cart.set(idx, qty - 1);
        else cart.delete(idx);
        renderCart();
      });

      const plus = document.createElement('button');
      plus.type = 'button';
      plus.className = 'ticket-mini-btn';
      plus.textContent = '+';
      plus.setAttribute('aria-label', `Sumar una unidad de ${item.name}`);
      plus.addEventListener('click', () => {
        cart.set(idx, Math.min(10, qty + 1));
        renderCart();
      });

      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'ticket-mini-btn';
      del.textContent = 'Quitar';
      del.setAttribute('aria-label', `Eliminar ${item.name} del pedido`);
      del.addEventListener('click', () => {
        cart.delete(idx);
        renderCart();
      });

      controls.append(minus, plus, del);
      li.append(meta, controls);
      itemsList.append(li);
    });

    if (!cart.size) {
      const emptyLi = document.createElement('li');
      emptyLi.className = 'ticket-empty';
      emptyLi.textContent = 'Tu pedido está vacío. Tocá cualquier plato de la carta para sumarlo.';
      itemsList.append(emptyLi);
    }

    if (totalEl) totalEl.textContent = formatMoney(total);
    if (ticketCountEl) ticketCountEl.textContent = `${count} ${count === 1 ? 'ítem' : 'ítems'}`;
    if (clearCartBtn) clearCartBtn.hidden = count === 0;
    if (orderOutputEl) orderOutputEl.textContent = '';

    if (headerBadge) {
      headerBadge.hidden = count === 0;
      headerBadge.textContent = String(count);
    }

    if (orderDock && dockLabel) {
      orderDock.hidden = count === 0;
      dockLabel.textContent = `Ver pedido (${count}) · ${formatMoney(total)}`;
    }
  }

  confirmBtn?.addEventListener('click', () => {
    const item = menu[activeItemIdx];
    if (!item) return;
    cart.set(activeItemIdx, Math.min(20, (cart.get(activeItemIdx) || 0) + activeQty));
    renderCart();
    closeItemModal();
    showToast(`${activeQty} × ${item.name} sumado a tu pedido de prueba`);

    if (orderDock && !orderDock.hidden && hasGSAP()) {
      window.gsap.fromTo(
        orderDock,
        { scale: 0.88 },
        { scale: 1, duration: 0.42, ease: 'elastic.out(1.1, 0.5)' }
      );
    }
  });

  summaryBtn?.addEventListener('click', () => {
    if (!orderOutputEl) return;
    if (!cart.size) {
      orderOutputEl.textContent = 'Primero elegí algún plato o promo de la carta para armar tu resumen.';
      return;
    }
    const parts = [];
    let total = 0;
    cart.forEach((qty, idx) => {
      const it = menu[idx];
      total += it.price * qty;
      parts.push(`${qty} × ${it.name}`);
    });
    orderOutputEl.textContent = `Resumen de prueba: ${parts.join(', ')} · Total ${formatMoney(total)}. Este es tu pedido de prueba: no se envió al local ni se realizó ningún cobro.`;
  });

  clearCartBtn?.addEventListener('click', () => {
    cart.clear();
    renderCart();
    showToast('Comanda vaciada.');
  });

  if (basket && orderDock && 'IntersectionObserver' in window) {
    new IntersectionObserver(
      (entries) => {
        orderDock.classList.toggle('at-basket', entries[0].isIntersecting);
      },
      { threshold: 0.12 }
    ).observe(basket);
  }

  renderCart();
})();
