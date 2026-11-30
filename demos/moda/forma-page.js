(() => {
  'use strict';

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hasGSAP = () => typeof window.gsap !== 'undefined' && !motionQuery.matches;
  const clamp = (n, min = 0, max = 1) => Math.max(min, Math.min(max, n));
  const formatMoney = n => '$ ' + Number(n).toLocaleString('es-UY', { maximumFractionDigits: 0 });

  /* ========================================================================
     TOAST NOTIFICATIONS & SHARE LINK
     ======================================================================== */
  const toastEl = document.getElementById('forma-toast');
  const toastMsg = toastEl?.querySelector('[data-toast-msg]');
  const toastAction = toastEl?.querySelector('[data-toast-action]');
  let toastTimer = 0;

  function showToast(msg, showBagBtn = false) {
    if (!toastEl || !toastMsg) return;
    toastMsg.textContent = msg;
    if (toastAction) toastAction.hidden = !showBagBtn;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove('is-visible'), 3600);
  }

  document.querySelector('[data-share]')?.addEventListener('click', async () => {
    const cleanUrl = location.href.split('#')[0];
    try {
      await navigator.clipboard.writeText(cleanUrl);
      showToast('Enlace copiado. Listo para compartir.');
    } catch {
      showToast('Copiá el enlace desde la barra del navegador.');
    }
  });

  /* ========================================================================
     1. 90-FRAME TRANSPARENT 360° WOMAN SCULPTURE + REAL VECTOR TEXT CHOREOGRAPHY
     ======================================================================== */
  const filmSection = document.querySelector('.forma-film');
  if (filmSection) {
    const sticky = filmSection.querySelector('.forma-film__sticky');
    const canvas = document.getElementById('forma-film-canvas');
    const ctx = canvas ? canvas.getContext('2d') : null;
    const poster = filmSection.querySelector('.forma-film__poster');
    const backdropWord = filmSection.querySelector('[data-hero-backdrop]');
    const coverStory = filmSection.querySelector('[data-hero-cover]');
    const sculptureEl = filmSection.querySelector('[data-hero-sculpture]');
    const shadowEl = filmSection.querySelector('[data-hero-shadow]');
    const stories = [...filmSection.querySelectorAll('[data-film-chapter]')];
    const tabs = [...filmSection.querySelectorAll('[data-film-tab]')];
    const progressEl = filmSection.querySelector('.forma-film__progress');

    const TOTAL_FRAMES = 90;
    const frames = new Array(TOTAL_FRAMES);
    const CHAPTER_STOPS = [0.0, 0.38, 0.66, 0.92];

    let targetProgress = 0;
    let smoothProgress = 0;
    let activeChapter = -1;
    let lastFrame = -1;
    let loadingStarted = false;
    let rafId = 0;

    function paintFrame(p) {
      if (!ctx || !canvas) return;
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
      // Clear canvas before drawing transparent RGBA WebP cutout
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(frames[idx], 0, 0, canvas.width, canvas.height);
      lastFrame = idx;
      canvas.hidden = false;
      if (poster) poster.hidden = true;
      canvas.dataset.frame = String(idx);
    }

    function chapterForProgress(p) {
      if (p < 0.27) return 0;
      if (p < 0.56) return 1;
      if (p < 0.8) return 2;
      return 3;
    }

    function updateLayeredTypography(p) {
      const mobile = window.innerWidth <= 720;
      // Replicate the video's serene rise & dissolve of CREALIA + giant FORMA in razor-sharp vector HTML
      const wordExit = clamp((p - 0.05) / 0.25);
      const wordEase = wordExit * wordExit * (3 - 2 * wordExit);

      if (backdropWord) {
        const yShift = -wordEase * (mobile ? 38 : 64);
        const opacity = 1 - wordEase;
        const blur = wordEase * 4.5;
        const tracking = wordEase * 0.045;
        backdropWord.style.transform = `translate3d(0, ${yShift.toFixed(1)}px, 0)`;
        backdropWord.style.opacity = opacity.toFixed(3);
        backdropWord.style.filter = blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : 'none';
        backdropWord.style.setProperty('--hero-spread', `${tracking.toFixed(4)}em`);
      }

      // Smoothly lift & dissolve desktop cover copy (Elegancia en cada forma + CTA) right with FORMA
      if (coverStory && !mobile) {
        const copyExit = clamp((p - 0.08) / 0.19);
        const copyEase = copyExit * copyExit * (3 - 2 * copyExit);
        const opacity = 1 - copyEase;
        coverStory.style.opacity = opacity.toFixed(3);
        coverStory.style.transform = `translate3d(0, ${(-copyEase * 32).toFixed(1)}px, 0)`;
        coverStory.style.pointerEvents = opacity > 0.25 ? 'auto' : 'none';
      } else if (coverStory && mobile) {
        coverStory.style.opacity = '';
        coverStory.style.transform = '';
        coverStory.style.pointerEvents = '';
      }

      // Subtle living studio presence on the rotating 360° sculpture & ground shadow
      if (sculptureEl && !motionQuery.matches) {
        const scale = 1 + Math.sin(p * Math.PI) * 0.025;
        sculptureEl.style.transform = `scale(${scale.toFixed(4)})`;
      }
      if (shadowEl && !motionQuery.matches) {
        const angleRad = p * Math.PI * 2;
        const sx = 1 + Math.sin(angleRad) * 0.06;
        const tx = Math.cos(angleRad) * 6;
        shadowEl.style.transform = `translateX(calc(-50% + ${tx.toFixed(1)}px)) scaleX(${sx.toFixed(3)})`;
      }
    }

    function setChapter(next) {
      if (next === activeChapter) return;
      activeChapter = next;
      sticky.dataset.chapter = String(activeChapter);
      stories.forEach((story, i) => {
        const active = i === activeChapter;
        story.classList.toggle('is-active', active);
        story.setAttribute('aria-hidden', String(!active));
      });
      tabs.forEach((tab, i) => {
        tab.setAttribute('aria-pressed', String(i === activeChapter));
      });
    }

    async function loadFrames() {
      if (loadingStarted) return;
      loadingStarted = true;
      const seeds = [0, 10, 22, 34, 45, 56, 68, 79, 89];
      const all = Array.from({ length: TOTAL_FRAMES }, (_, i) => i);
      const queue = [...new Set([...seeds, ...all])];

      async function worker() {
        while (queue.length) {
          const i = queue.shift();
          const img = new Image();
          img.decoding = 'async';
          img.src = `../assets/forma-scroll/${String(i).padStart(3, '0')}.webp`;
          try {
            await img.decode();
            frames[i] = img;
            paintFrame(smoothProgress);
          } catch {}
        }
      }

      await Promise.all(Array.from({ length: 4 }, worker));
    }

    function readScrollProgress() {
      if (motionQuery.matches) return CHAPTER_STOPS[Math.max(0, activeChapter)] || 0;
      const scrollable = Math.max(1, filmSection.offsetHeight - sticky.offsetHeight);
      const headerOffset = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 64;
      return clamp((headerOffset - filmSection.getBoundingClientRect().top) / scrollable);
    }

    function tick() {
      rafId = 0;
      if (!motionQuery.matches) {
        targetProgress = readScrollProgress();
        const diff = targetProgress - smoothProgress;
        smoothProgress = Math.abs(diff) < 0.0012 ? targetProgress : smoothProgress + diff * 0.16;
      }

      const chapter = chapterForProgress(smoothProgress);
      setChapter(chapter);
      updateLayeredTypography(smoothProgress);
      if (progressEl) progressEl.style.setProperty('--progress', smoothProgress.toFixed(4));
      paintFrame(smoothProgress);

      if (!motionQuery.matches && Math.abs(targetProgress - smoothProgress) >= 0.0012) {
        rafId = requestAnimationFrame(tick);
      }
    }

    function scheduleTick() {
      if (!rafId) rafId = requestAnimationFrame(tick);
    }

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => {
        if (motionQuery.matches) {
          targetProgress = CHAPTER_STOPS[i];
          smoothProgress = CHAPTER_STOPS[i];
          setChapter(i);
          updateLayeredTypography(smoothProgress);
          paintFrame(smoothProgress);
          return;
        }
        const scrollable = Math.max(1, filmSection.offsetHeight - sticky.offsetHeight);
        const headerOffset = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 64;
        const filmTop = window.scrollY + filmSection.getBoundingClientRect().top - headerOffset;
        window.scrollTo({
          top: filmTop + scrollable * CHAPTER_STOPS[i],
          behavior: 'smooth'
        });
      });
    });

    window.addEventListener('scroll', scheduleTick, { passive: true });
    window.addEventListener('resize', scheduleTick);
    loadFrames();
    setChapter(0);
    updateLayeredTypography(0);
    tick();
  }

  /* ========================================================================
     2. INTERACTIVE COLOR ATELIER ("UN VESTIDO. TU COLOR.")
     ======================================================================== */
  const DRESS_COLORS = {
    negro: {
      label: 'Negro',
      image: 'assets/dress-negro.webp',
      note: 'Satén ónix de reflejo profundo: sobriedad nocturna con silueta líquida.'
    },
    champagne: {
      label: 'Champagne',
      image: 'assets/dress-champagne.webp',
      note: 'Tono champagne cálido que atrapa la luz natural y estiliza el drapeado.'
    },
    borgona: {
      label: 'Borgoña',
      image: 'assets/dress-borgona.webp',
      note: 'Borgoña couture, sello de la colección Forma para noches sin estridencias.'
    }
  };

  let activeDressColor = 'borgona';
  const triptychItems = [...document.querySelectorAll('[data-atelier-color]')];
  const atelierColorLabel = document.querySelector('[data-atelier-color-name]');
  const atelierColorNote = document.querySelector('[data-atelier-color-note]');
  const filmPaletteThumb = document.querySelector('[data-film-palette-thumb]');
  const filmPaletteLabel = document.querySelector('[data-film-palette-label]');
  const filmPaletteBtns = [...document.querySelectorAll('[data-film-swatch]')];

  function selectDressColor(colorKey, syncCatalog = true) {
    const data = DRESS_COLORS[colorKey];
    if (!data) return;
    activeDressColor = colorKey;

    triptychItems.forEach(item => {
      const selected = item.dataset.atelierColor === colorKey;
      item.classList.toggle('is-selected', selected);
      item.setAttribute('aria-pressed', String(selected));
    });

    if (atelierColorLabel) atelierColorLabel.textContent = `Vestido Satinado Nocturno — ${data.label}`;
    if (atelierColorNote) atelierColorNote.textContent = data.note;

    if (filmPaletteThumb) filmPaletteThumb.src = data.image;
    if (filmPaletteLabel) filmPaletteLabel.textContent = `Tono seleccionado: ${data.label}`;
    filmPaletteBtns.forEach(b => {
      const active = b.dataset.filmSwatch === colorKey;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });

    if (syncCatalog) {
      const dressCard = document.getElementById('look-0-a');
      const cardSwatch = dressCard?.querySelector(`[data-card-color="${colorKey}"]`);
      if (cardSwatch) applyCardColor(dressCard, cardSwatch);
    }
  }

  triptychItems.forEach(item => {
    item.addEventListener('click', () => selectDressColor(item.dataset.atelierColor));
  });

  filmPaletteBtns.forEach(btn => {
    btn.addEventListener('click', () => selectDressColor(btn.dataset.filmSwatch));
  });

  document.querySelector('[data-atelier-add-dress]')?.addEventListener('click', () => {
    const data = DRESS_COLORS[activeDressColor];
    addToBag({
      id: 'look-0-a',
      size: activeAtelierSize || 'M',
      color: data.label,
      image: data.image
    });
  });

  /* ========================================================================
     3. INTERACTIVE SIZE ATELIER ("EL ARTE DE ENCONTRAR TU TALLE.")
     ======================================================================== */
  const SIZE_GUIDE = {
    XS: { busto: '80–84 cm', cintura: '62–66 cm', cadera: '88–92 cm' },
    S:  { busto: '85–89 cm', cintura: '67–71 cm', cadera: '93–97 cm' },
    M:  { busto: '90–94 cm', cintura: '72–76 cm', cadera: '98–102 cm' },
    L:  { busto: '95–100 cm', cintura: '77–82 cm', cadera: '103–108 cm' },
    XL: { busto: '101–107 cm', cintura: '83–89 cm', cadera: '109–115 cm' }
  };

  let activeAtelierSize = 'M';
  const sizeAtelierBtns = [...document.querySelectorAll('[data-atelier-size]')];
  const bustoOut = document.querySelector('[data-measure="busto"]');
  const cinturaOut = document.querySelector('[data-measure="cintura"]');
  const caderaOut = document.querySelector('[data-measure="cadera"]');
  const guideRows = [...document.querySelectorAll('[data-guide-row]')];
  const guideToggle = document.querySelector('[data-toggle-size-table]');
  const guideTable = document.getElementById('forma-size-table');

  function setAtelierSize(sz) {
    const data = SIZE_GUIDE[sz];
    if (!data) return;
    activeAtelierSize = sz;
    sizeAtelierBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.atelierSize === sz)));
    if (bustoOut) bustoOut.textContent = data.busto;
    if (cinturaOut) cinturaOut.textContent = data.cintura;
    if (caderaOut) caderaOut.textContent = data.cadera;
    guideRows.forEach(tr => tr.classList.toggle('is-active', tr.dataset.guideRow === sz));
  }

  sizeAtelierBtns.forEach(b => b.addEventListener('click', () => setAtelierSize(b.dataset.atelierSize)));

  guideToggle?.addEventListener('click', () => {
    if (!guideTable) return;
    const opening = guideTable.hidden;
    guideTable.hidden = !opening;
    guideToggle.setAttribute('aria-expanded', String(opening));
    guideToggle.textContent = opening ? 'Ocultar tabla completa ↑' : 'Explorá la guía completa de medidas ↗';
  });

  /* ========================================================================
     4. EDITORIAL CATALOG: FILTERS, INLINE COLOR & SIZE PICKERS, LOOK LINKS
     ======================================================================== */
  const catalogCards = [...document.querySelectorAll('.editorial-card')];
  const filterBtns = [...document.querySelectorAll('[data-filter]')];
  const countEl = document.getElementById('forma-catalog-count');

  function applyFilter(filterKey, animate = true) {
    filterBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === filterKey)));
    let visible = 0;
    const shown = [];
    catalogCards.forEach(card => {
      const match =
        filterKey === 'all' ||
        (filterKey === 'sale' ? card.dataset.sale === 'true' : card.dataset.category === filterKey);
      card.hidden = !match;
      if (match) {
        visible++;
        shown.push(card);
      }
    });
    if (countEl) countEl.textContent = `${visible} ${visible === 1 ? 'pieza' : 'piezas'}`;
    if (animate && hasGSAP() && shown.length) {
      window.gsap.fromTo(
        shown,
        { opacity: 0.3, y: 16 },
        { opacity: 1, y: 0, duration: 0.42, stagger: 0.03, ease: 'power3.out', clearProps: 'opacity,transform' }
      );
    }
  }

  filterBtns.forEach(btn => btn.addEventListener('click', () => applyFilter(btn.dataset.filter)));

  // Jump triggers across page (Night Edition spread, -30% Sale Banner, Film Chapter 3)
  document.querySelectorAll('[data-jump-filter]').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      applyFilter(el.dataset.jumpFilter);
      document.getElementById('coleccion')?.scrollIntoView({
        behavior: motionQuery.matches ? 'instant' : 'smooth'
      });
    });
  });

  function applyCardColor(card, swatchBtn) {
    card.querySelectorAll('[data-card-color]').forEach(b => {
      const active = b === swatchBtn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    card.dataset.selectedColor = swatchBtn.dataset.colorLabel || '';
    card.dataset.selectedImage = swatchBtn.dataset.colorImage || card.dataset.image;
    const img = card.querySelector('.editorial-card__img');
    if (img && swatchBtn.dataset.colorImage) {
      img.src = swatchBtn.dataset.colorImage;
    }
  }

  catalogCards.forEach(card => {
    // Inline size selector
    card.querySelectorAll('[data-card-size]').forEach(szBtn => {
      szBtn.addEventListener('click', () => {
        card.querySelectorAll('[data-card-size]').forEach(b => {
          const active = b === szBtn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        card.dataset.selectedSize = szBtn.dataset.cardSize;
      });
    });

    // Inline color swatches (e.g. Vestido Satinado Nocturno)
    card.querySelectorAll('[data-card-color]').forEach(swBtn => {
      swBtn.addEventListener('click', () => {
        applyCardColor(card, swBtn);
        if (card.id === 'look-0-a') selectDressColor(swBtn.dataset.cardColor, false);
      });
    });

    // Add to bag button
    const addBtn = card.querySelector('[data-add-bag]');
    addBtn?.addEventListener('click', () => {
      addToBag({
        id: card.id,
        size: card.dataset.selectedSize || card.dataset.defaultSize || 'Única',
        color: card.dataset.selectedColor || '',
        image: card.dataset.selectedImage || card.dataset.image
      });
      addBtn.classList.add('is-added');
      const prevText = addBtn.textContent;
      addBtn.textContent = 'Agregado a tu bolsa ✓';
      window.setTimeout(() => {
        addBtn.classList.remove('is-added');
        addBtn.textContent = prevText;
      }, 1600);
    });

    // "Ver en el look ↗" links reopen that exact outfit in the 3D Lookbook
    card.querySelectorAll('[data-open-look]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.preventDefault();
        const idx = Number(btn.dataset.openLook);
        document.getElementById('lookbook')?.scrollIntoView({
          behavior: motionQuery.matches ? 'instant' : 'smooth',
          block: 'start'
        });
        window.dispatchEvent(
          new CustomEvent('forma:choose-look', { detail: { index: idx, openModal: true } })
        );
      });
    });
  });

  // Receive jump-to-catalog events from the 3D Lookbook's Garment Info Cartel!
  window.addEventListener('forma:goto-product', e => {
    const { id, size, colorKey } = e.detail || {};
    if (!id) return;
    applyFilter('all', false);
    const card = document.getElementById(id);
    if (!card) return;

    if (size) {
      const szBtn = card.querySelector(`[data-card-size="${size}"]`);
      if (szBtn) szBtn.click();
    }
    if (colorKey) {
      const swBtn = card.querySelector(`[data-card-color="${colorKey}"]`);
      if (swBtn) applyCardColor(card, swBtn);
    }

    card.scrollIntoView({
      behavior: motionQuery.matches ? 'instant' : 'smooth',
      block: 'center'
    });
    card.focus({ preventScroll: true });
    history.replaceState(null, '', '#' + id);

    card.classList.remove('is-spotlight-arrival');
    void card.offsetWidth;
    card.classList.add('is-spotlight-arrival');

    if (hasGSAP()) {
      window.gsap.fromTo(
        card,
        { scale: 0.97 },
        { scale: 1, duration: 0.55, ease: 'back.out(1.4)', clearProps: 'transform' }
      );
    }
    window.setTimeout(() => card.classList.remove('is-spotlight-arrival'), 3200);
  });

  /* ========================================================================
     5. UNIFIED LUXURY SHOPPING BAG (DRAWER + IN-PAGE SUMMARY)
     ======================================================================== */
  const CATALOG_LOOKUP = {};
  catalogCards.forEach(card => {
    CATALOG_LOOKUP[card.id] = {
      id: card.id,
      name: card.dataset.name,
      price: Number(card.dataset.price),
      oldPrice: card.dataset.oldPrice ? Number(card.dataset.oldPrice) : null,
      image: card.dataset.image
    };
  });

  const bag = []; // { key, id, name, price, oldPrice, size, color, image, qty }
  const drawerBackdrop = document.getElementById('forma-bag-drawer');
  const headerBagCount = document.querySelector('[data-header-bag-count]');
  const bagLists = [...document.querySelectorAll('[data-bag-list]')];
  const bagSubtotals = [...document.querySelectorAll('[data-bag-total]')];
  const bagSavingsRows = [...document.querySelectorAll('[data-bag-savings-row]')];
  const bagSavingsVals = [...document.querySelectorAll('[data-bag-savings]')];
  const bagOutputs = [...document.querySelectorAll('[data-bag-output]')];

  function openBagDrawer() {
    if (!drawerBackdrop) return;
    drawerBackdrop.classList.add('is-open');
    drawerBackdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeBagDrawer() {
    if (!drawerBackdrop) return;
    drawerBackdrop.classList.remove('is-open');
    drawerBackdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-open-bag]').forEach(b => b.addEventListener('click', openBagDrawer));
  document.querySelectorAll('[data-close-bag]').forEach(b => b.addEventListener('click', closeBagDrawer));
  drawerBackdrop?.addEventListener('click', e => {
    if (e.target === drawerBackdrop) closeBagDrawer();
  });
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && drawerBackdrop?.classList.contains('is-open')) {
      closeBagDrawer();
    }
  });

  toastAction?.addEventListener('click', () => {
    toastEl?.classList.remove('is-visible');
    openBagDrawer();
  });

  function renderBag() {
    const totalCount = bag.reduce((s, it) => s + it.qty, 0);
    const totalPrice = bag.reduce((s, it) => s + it.price * it.qty, 0);
    const totalSavings = bag.reduce(
      (s, it) => s + (it.oldPrice ? (it.oldPrice - it.price) * it.qty : 0),
      0
    );

    if (headerBagCount) headerBagCount.textContent = String(totalCount);

    bagLists.forEach(list => {
      list.replaceChildren();
      if (!bag.length) {
        const li = document.createElement('li');
        li.className = 'bag-empty';
        li.textContent = 'Todavía no sumaste piezas. Explorá el lookbook 3D o elegí desde el catálogo.';
        list.append(li);
        return;
      }

      bag.forEach((item, idx) => {
        const li = document.createElement('li');
        li.className = 'bag-item';

        const img = document.createElement('img');
        img.className = 'bag-item__thumb';
        img.src = item.image;
        img.alt = item.name;

        const info = document.createElement('div');
        info.className = 'bag-item__info';
        const strong = document.createElement('strong');
        strong.textContent = item.name;
        const small = document.createElement('small');
        const variantParts = [];
        if (item.color) variantParts.push(item.color);
        if (item.size) variantParts.push(`Talle ${item.size}`);
        small.textContent = variantParts.join(' · ');
        info.append(strong, small);

        const controls = document.createElement('div');
        controls.className = 'bag-item__controls';

        const priceSpan = document.createElement('span');
        priceSpan.className = 'bag-item__price';
        priceSpan.textContent = formatMoney(item.price * item.qty);

        const qtyRow = document.createElement('div');
        qtyRow.className = 'bag-qty-row';

        const minus = document.createElement('button');
        minus.type = 'button';
        minus.textContent = '−';
        minus.setAttribute('aria-label', `Quitar una unidad de ${item.name}`);
        minus.addEventListener('click', () => {
          if (item.qty > 1) item.qty--;
          else bag.splice(idx, 1);
          renderBag();
        });

        const qtyVal = document.createElement('span');
        qtyVal.textContent = String(item.qty);

        const plus = document.createElement('button');
        plus.type = 'button';
        plus.textContent = '+';
        plus.setAttribute('aria-label', `Sumar una unidad de ${item.name}`);
        plus.addEventListener('click', () => {
          item.qty = Math.min(10, item.qty + 1);
          renderBag();
        });

        qtyRow.append(minus, qtyVal, plus);

        const rem = document.createElement('button');
        rem.type = 'button';
        rem.className = 'bag-remove-link';
        rem.textContent = 'Quitar';
        rem.addEventListener('click', () => {
          bag.splice(idx, 1);
          renderBag();
        });

        controls.append(priceSpan, qtyRow, rem);
        li.append(img, info, controls);
        list.append(li);
      });
    });

    bagSubtotals.forEach(el => (el.textContent = formatMoney(totalPrice)));
    bagSavingsRows.forEach(row => (row.hidden = totalSavings <= 0));
    bagSavingsVals.forEach(el => (el.textContent = `−${formatMoney(totalSavings)}`));
    bagOutputs.forEach(out => (out.textContent = ''));
  }

  function addToBag({ id, size = 'Única', color = '', image }) {
    const product = CATALOG_LOOKUP[id];
    if (!product) return;
    const key = `${id}|${size}|${color}`;
    const existing = bag.find(it => it.key === key);
    if (existing) {
      existing.qty = Math.min(10, existing.qty + 1);
    } else {
      bag.push({
        key,
        id,
        name: product.name,
        price: product.price,
        oldPrice: product.oldPrice,
        size,
        color,
        image: image || product.image,
        qty: 1
      });
    }
    renderBag();
    const label = [product.name, color, size && size !== 'Única' ? `Talle ${size}` : '']
      .filter(Boolean)
      .join(' · ');
    showToast(`${label} sumado a tu bolsa.`, true);

    if (headerBagCount && hasGSAP()) {
      window.gsap.fromTo(
        headerBagCount,
        { scale: 1.45 },
        { scale: 1, duration: 0.42, ease: 'elastic.out(1.2, 0.5)' }
      );
    }
  }

  window.addEventListener('forma:add-to-cart', e => {
    if (e.detail?.id) addToBag(e.detail);
  });

  document.querySelectorAll('[data-bag-summary]').forEach(btn => {
    btn.addEventListener('click', () => {
      const msg = bag.length
        ? `Selección de prueba: ${bag
            .map(it => `${it.qty} × ${it.name}${it.color ? ' (' + it.color + ')' : ''}${it.size ? ' · ' + it.size : ''}`)
            .join(', ')}. Total ${formatMoney(bag.reduce((s, i) => s + i.price * i.qty, 0))}. Demostración ilustrativa: no se realizó ninguna compra ni cobro.`
        : 'Primero sumá alguna prenda desde el lookbook 3D o el catálogo para ver el resumen.';
      bagOutputs.forEach(out => (out.textContent = msg));
    });
  });

  document.querySelectorAll('[data-bag-clear]').forEach(btn => {
    btn.addEventListener('click', () => {
      bag.length = 0;
      renderBag();
      showToast('Bolsa vaciada.');
    });
  });

  // Init defaults
  selectDressColor('borgona', false);
  setAtelierSize('M');
  applyFilter('all', false);
  renderBag();
})();
