(() => {
  const stage = document.querySelector('.demo-stage');
  if (!stage) return;

  const cards = [...stage.querySelectorAll('.demo-door')];
  const dots = [...stage.querySelectorAll('[data-carousel-dot]')];
  const overlay = stage.querySelector('.demo-overlay');
  const openLink = document.querySelector('.demo-open');
  const controls = document.querySelector('.demo-showroom-controls');

  if (!cards.length) return;

  const N = cards.length;
  const AUTOPLAY_MS = 3000;
  const gsapLib = window.gsap || null;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const cardMeta = cards.map((card) => ({
    el: card,
    shade: card.querySelector('.demo-door-shade'),
    tag: card.querySelector('.demo-tag'),
    name: card.dataset.name || '',
    title: card.dataset.title || '',
    subtitle: card.dataset.subtitle || '',
    tagline: card.dataset.tagline || '',
  }));

  const dotBars = dots.map((dot) => dot.querySelector('i'));

  let current = Math.min(2, N - 1);
  const cardSlots = cards.map((_, i) => wrapSlot(i - current));
  const cardTweens = new Array(N).fill(null);

  let metrics = computeMetrics();
  let drag = null;
  let suppressClick = false;
  let suppressTimer = 0;
  let autoplayTimer = 0;
  let progressTween = null;

  function wrapSlot(delta) {
    let d = ((delta % N) + N) % N;
    if (d > N / 2) d -= N;
    return d;
  }

  function wrapContinuous(slot) {
    let s = slot;
    while (s > 2.55) s -= N;
    while (s < -2.55) s += N;
    return s;
  }

  function computeMetrics() {
    const sw = Math.max(260, stage.clientWidth || 1000);
    const sh = Math.max(360, stage.clientHeight || 560);

    if (sw <= 600) {
      const cardW = Math.round(Math.min(232, Math.max(178, sw * 0.6), sh * 0.48));
      const cardH = Math.round(cardW * 1.58);
      const perspective = Math.round(cardW * 3.85);
      return {
        sw,
        sh,
        cardW,
        cardH,
        perspective,
        copyInset: 0.42,
        dragUnit: cardW * 0.9,
        knots: [0, 1, 2, 2.55],
        x: [0, cardW * 1.07, cardW * 1.84, cardW * 2.16],
        z: [0, -cardW * 0.56, -cardW * 1.18, -cardW * 1.52],
        ry: [0, 30, 44, 52],
        scale: [1, 0.9, 0.78, 0.72],
        shade: [0, 0.14, 0.26, 0.4],
        opacity: [1, 0.9, 0.56, 0],
      };
    }

    if (sw < 980) {
      const cardW = Math.round(Math.min(226, Math.max(172, sw * 0.265), sh * 0.445));
      const cardH = Math.round(cardW * 1.6);
      const perspective = Math.round(cardW * 4.2);
      return {
        sw,
        sh,
        cardW,
        cardH,
        perspective,
        copyInset: 0.42,
        dragUnit: cardW * 1.02,
        knots: [0, 1, 2, 2.55],
        x: [0, cardW * 1.08, cardW * 2.18, cardW * 2.56],
        z: [0, -cardW * 0.58, -cardW * 1.16, -cardW * 1.54],
        ry: [0, 28, 43, 50],
        scale: [1, 0.94, 0.86, 0.78],
        shade: [0, 0.1, 0.2, 0.34],
        opacity: [1, 0.92, 0.78, 0],
      };
    }

    const cardW = Math.round(Math.min(266, Math.max(206, sw * 0.205), sh * 0.445));
    const cardH = Math.round(cardW * 1.6);
    const perspective = Math.round(cardW * 4.25);
    return {
      sw,
      sh,
      cardW,
      cardH,
      perspective,
      copyInset: 0.42,
      dragUnit: cardW * 1.05,
      knots: [0, 1, 2, 2.55],
      x: [0, cardW * 1.09, cardW * 2.24, cardW * 2.64],
      z: [0, -cardW * 0.58, -cardW * 1.15, -cardW * 1.56],
      ry: [0, 28, 44, 51],
      scale: [1, 0.94, 0.86, 0.78],
      shade: [0, 0.08, 0.18, 0.32],
      opacity: [1, 0.92, 0.78, 0],
    };
  }

  function syncStageVars() {
    metrics = computeMetrics();
    stage.style.setProperty('--card-w', `${metrics.cardW}px`);
    stage.style.setProperty('--card-h', `${metrics.cardH}px`);
    stage.style.setProperty('--demo-perspective', `${metrics.perspective}px`);
    stage.style.setProperty('--copy-inset', String(metrics.copyInset));
  }

  function lerpKnots(absVal, values) {
    const k = metrics.knots;
    if (absVal <= k[0]) return values[0];
    const last = k.length - 1;
    if (absVal >= k[last]) return values[last];
    for (let i = 0; i < last; i++) {
      if (absVal <= k[i + 1]) {
        const t = (absVal - k[i]) / (k[i + 1] - k[i]);
        return values[i] + (values[i + 1] - values[i]) * t;
      }
    }
    return values[last];
  }

  function applyCardPose(index, slot) {
    cardSlots[index] = slot;
    const abs = Math.abs(slot);
    const sign = slot < 0 ? -1 : slot > 0 ? 1 : 0;

    const x = sign * lerpKnots(abs, metrics.x);
    const z = lerpKnots(abs, metrics.z);
    // Concave inward arc: left cards (slot < 0) rotateY(+), right cards (slot > 0) rotateY(-)
    const ry = -sign * lerpKnots(abs, metrics.ry);
    const scale = lerpKnots(abs, metrics.scale);
    const shade = lerpKnots(abs, metrics.shade);
    const opacity = lerpKnots(abs, metrics.opacity);
    const zIndex = Math.round(40 - abs * 12);

    const item = cardMeta[index];
    item.el.style.transform = `translate3d(${x.toFixed(2)}px, 0px, ${z.toFixed(2)}px) rotateY(${ry.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
    item.el.style.opacity = opacity.toFixed(3);
    item.el.style.zIndex = String(zIndex);
    if (item.shade) {
      item.shade.style.opacity = shade.toFixed(3);
    }
  }

  function syncMetadata(index) {
    cardMeta.forEach((item, i) => {
      const active = i === index;
      item.el.classList.toggle('is-active', active);
      item.el.setAttribute('aria-current', active ? 'true' : 'false');
    });

    dots.forEach((dot, i) => {
      dot.setAttribute('aria-selected', String(i === index));
    });

    if (openLink) {
      const activeCard = cardMeta[index];
      openLink.href = activeCard.el.href;
      const span = openLink.querySelector('span');
      if (span) span.textContent = `Explorar ${activeCard.name}`;
    }
  }

  function updateTags(prevIndex, nextIndex, instant) {
    cardMeta.forEach((item, i) => {
      if (!item.tag) return;
      if (gsapLib) gsapLib.killTweensOf(item.tag);

      if (instant || !gsapLib) {
        item.tag.style.opacity = i === nextIndex ? '1' : '0';
        item.tag.style.transform = 'translateY(0px)';
        return;
      }

      if (i === nextIndex) {
        gsapLib.fromTo(
          item.tag,
          { opacity: 0, y: 6 },
          { opacity: 1, y: 0, delay: 0.24, duration: 0.34, ease: 'power2.out', overwrite: true }
        );
      } else if (i === prevIndex) {
        gsapLib.to(item.tag, {
          opacity: 0,
          y: -5,
          duration: 0.16,
          ease: 'power2.in',
          overwrite: true,
        });
      } else {
        item.tag.style.opacity = '0';
      }
    });
  }

  function setOverlayCopy(index) {
    if (!overlay) return;
    const stack = overlay.querySelector('.demo-copy-stack:not(.is-outgoing)');
    if (!stack) return;
    const item = cardMeta[index];
    const main = stack.querySelector('.demo-title-main');
    const sub = stack.querySelector('.demo-title-sub');
    const tagline = stack.querySelector('.demo-tagline');
    if (main) main.textContent = item.title;
    if (sub) sub.textContent = item.subtitle;
    if (tagline) tagline.textContent = item.tagline;
  }

  function animateOverlayCopy(nextIndex, direction, instant) {
    if (!overlay) return;
    const stack = overlay.querySelector('.demo-copy-stack:not(.is-outgoing)');
    if (!stack) return;

    overlay.querySelectorAll('.demo-copy-stack.is-outgoing').forEach((g) => {
      if (gsapLib) gsapLib.killTweensOf(g);
      g.remove();
    });

    if (instant || !gsapLib) {
      setOverlayCopy(nextIndex);
      if (gsapLib) gsapLib.set(stack, { clearProps: 'all' });
      stack.style.opacity = '1';
      return;
    }

    const ghost = stack.cloneNode(true);
    ghost.classList.add('is-outgoing');
    ghost.setAttribute('aria-hidden', 'true');
    overlay.appendChild(ghost);

    gsapLib.fromTo(
      ghost,
      { x: 0, opacity: parseFloat(getComputedStyle(stack).opacity) || 1, filter: 'blur(0px)' },
      {
        x: -direction * 30,
        opacity: 0,
        filter: 'blur(4px)',
        duration: 0.24,
        ease: 'power2.in',
        onComplete: () => ghost.remove(),
      }
    );

    setOverlayCopy(nextIndex);
    gsapLib.set(stack, { opacity: 1, x: 0 });
    const parts = [
      stack.querySelector('.demo-title-main'),
      stack.querySelector('.demo-title-sub'),
      stack.querySelector('.demo-divider'),
      stack.querySelector('.demo-tagline'),
    ].filter(Boolean);

    gsapLib.killTweensOf(parts);
    gsapLib.fromTo(
      parts,
      { x: direction * 26, opacity: 0, filter: 'blur(4px)' },
      {
        x: 0,
        opacity: 1,
        filter: 'blur(0px)',
        duration: 0.44,
        delay: 0.16,
        stagger: 0.032,
        ease: 'power3.out',
        clearProps: 'filter,transform',
        overwrite: true,
      }
    );
  }

  /* 3-second autoplay with synchronized progress pill */
  function stopAutoplay() {
    clearTimeout(autoplayTimer);
    autoplayTimer = 0;
    if (progressTween) {
      progressTween.kill();
      progressTween = null;
    }
  }

  function resetDotBars(activeIndex, filled = false) {
    dotBars.forEach((bar, i) => {
      if (!bar) return;
      if (gsapLib) gsapLib.killTweensOf(bar);
      bar.style.transform = i === activeIndex && filled ? 'scaleX(1)' : 'scaleX(0)';
    });
  }

  function startAutoplay() {
    stopAutoplay();
    if (reducedMotion.matches || document.hidden || (drag && drag.active)) {
      resetDotBars(current, true);
      return;
    }

    resetDotBars(current, false);
    const activeBar = dotBars[current];
    if (activeBar && gsapLib) {
      progressTween = gsapLib.fromTo(
        activeBar,
        { scaleX: 0 },
        { scaleX: 1, duration: AUTOPLAY_MS / 1000, ease: 'none' }
      );
    }

    autoplayTimer = window.setTimeout(() => {
      if (!document.hidden && !(drag && drag.active)) {
        move(1);
      }
    }, AUTOPLAY_MS);
  }

  function goTo(targetIndex, forcedStep = null, instant = false) {
    const nextIndex = ((targetIndex % N) + N) % N;
    const prevIndex = current;
    const step = forcedStep !== null ? forcedStep : wrapSlot(nextIndex - prevIndex);
    const noAnim = instant || reducedMotion.matches || !gsapLib;

    if (step === 0 && !instant) {
      snapBack(noAnim);
      startAutoplay();
      return;
    }

    current = nextIndex;
    syncMetadata(nextIndex);
    updateTags(prevIndex, nextIndex, noAnim);
    animateOverlayCopy(nextIndex, step >= 0 ? 1 : -1, noAnim);

    const exitEdge = step > 0 ? -2.55 : 2.55;
    const enterEdge = -exitEdge;

    for (let i = 0; i < N; i++) {
      if (cardTweens[i]) {
        cardTweens[i].kill();
        cardTweens[i] = null;
      }

      const fromSlot = cardSlots[i];
      const toSlot = wrapSlot(i - nextIndex);

      if (noAnim) {
        applyCardPose(i, toSlot);
        continue;
      }

      const naturalEnd = fromSlot - step;
      const wraps = Math.abs(naturalEnd - toSlot) > 0.35;
      const proxy = { slot: fromSlot };

      if (!wraps) {
        cardTweens[i] = gsapLib.to(proxy, {
          slot: toSlot,
          duration: 0.62,
          ease: 'power3.out',
          onUpdate: () => applyCardPose(i, proxy.slot),
          onComplete: () => {
            applyCardPose(i, toSlot);
            cardTweens[i] = null;
          },
        });
      } else {
        const outDist = Math.max(0.2, Math.abs(exitEdge - fromSlot));
        const inDist = Math.max(0.2, Math.abs(toSlot - enterEdge));
        const total = 0.64;
        const outDur = Math.min(0.3, Math.max(0.18, (outDist / (outDist + inDist)) * total));
        const inDur = total - outDur;

        const tl = gsapLib.timeline({
          onComplete: () => {
            applyCardPose(i, toSlot);
            cardTweens[i] = null;
          },
        });

        tl.to(proxy, {
          slot: exitEdge,
          duration: outDur,
          ease: 'power2.in',
          onUpdate: () => applyCardPose(i, proxy.slot),
        })
          .add(() => {
            proxy.slot = enterEdge;
            applyCardPose(i, enterEdge);
          })
          .to(proxy, {
            slot: toSlot,
            duration: inDur,
            ease: 'power3.out',
            onUpdate: () => applyCardPose(i, proxy.slot),
          });

        cardTweens[i] = tl;
      }
    }

    startAutoplay();
  }

  function snapBack(instant = false) {
    const noAnim = instant || reducedMotion.matches || !gsapLib;
    for (let i = 0; i < N; i++) {
      if (cardTweens[i]) {
        cardTweens[i].kill();
        cardTweens[i] = null;
      }
      const target = wrapSlot(i - current);
      if (noAnim) {
        applyCardPose(i, target);
      } else {
        const proxy = { slot: cardSlots[i] };
        cardTweens[i] = gsapLib.to(proxy, {
          slot: target,
          duration: 0.45,
          ease: 'power3.out',
          onUpdate: () => applyCardPose(i, proxy.slot),
          onComplete: () => {
            applyCardPose(i, target);
            cardTweens[i] = null;
          },
        });
      }
    }

    const stack = overlay?.querySelector('.demo-copy-stack:not(.is-outgoing)');
    if (stack) {
      if (gsapLib && !noAnim) {
        gsapLib.to(stack, { opacity: 1, x: 0, duration: 0.32, ease: 'power2.out', overwrite: true });
      } else {
        stack.style.opacity = '1';
        stack.style.transform = '';
      }
    }
  }

  function move(step) {
    goTo(current + step, step);
  }

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const idx = Number(dot.dataset.carouselDot);
      if (!Number.isNaN(idx) && idx !== current) goTo(idx);
    });
  });

  // Clicking any non-centered demo smoothly brings it to the front; clicking the centered demo opens it
  cards.forEach((card, index) => {
    card.addEventListener('click', (e) => {
      if (suppressClick) {
        e.preventDefault();
        suppressClick = false;
        return;
      }
      if (index !== current) {
        e.preventDefault();
        goTo(index);
      }
    });
  });

  // Keyboard navigation when stage is focused
  stage.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      move(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      move(-1);
    }
  });

  // Pointer & touch dragging with real-time 3D concave tracking
  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (e.target.closest('.demo-dots')) return;
    drag = {
      x: e.clientX,
      y: e.clientY,
      lastX: e.clientX,
      lastTime: performance.now(),
      vx: 0,
      dx: 0,
      id: e.pointerId,
      active: false,
      baseSlots: cards.map((_, i) => wrapSlot(i - current)),
    };
  });

  stage.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;

    if (!drag.active) {
      if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 10) {
        drag = null;
        return;
      }
      if (Math.abs(dx) > 8) {
        drag.active = true;
        stopAutoplay();
        stage.classList.add('dragging');
        try {
          stage.setPointerCapture(e.pointerId);
        } catch {}
        for (let i = 0; i < N; i++) {
          cardTweens[i]?.kill();
          cardTweens[i] = null;
        }
      }
    }

    if (!drag.active) return;

    const now = performance.now();
    const dt = Math.max(1, now - drag.lastTime);
    drag.vx = (e.clientX - drag.lastX) / dt;
    drag.lastX = e.clientX;
    drag.lastTime = now;
    drag.dx = dx;

    const fraction = Math.max(-1.35, Math.min(1.35, -dx / metrics.dragUnit));
    for (let i = 0; i < N; i++) {
      applyCardPose(i, wrapContinuous(drag.baseSlots[i] - fraction));
    }

    const stack = overlay?.querySelector('.demo-copy-stack:not(.is-outgoing)');
    if (stack) {
      const fade = Math.max(0.2, 1 - Math.abs(fraction) * 1.15);
      stack.style.opacity = fade.toFixed(3);
      stack.style.transform = `translate3d(${(dx * 0.14).toFixed(1)}px, 0, 0)`;
    }
  });

  function endDrag() {
    if (!drag) return;
    const d = drag;
    drag = null;
    stage.classList.remove('dragging');
    try {
      if (stage.hasPointerCapture(d.id)) stage.releasePointerCapture(d.id);
    } catch {}

    if (d.active) {
      suppressClick = true;
      clearTimeout(suppressTimer);
      suppressTimer = setTimeout(() => {
        suppressClick = false;
      }, 80);

      const fastFlick = Math.abs(d.vx) > 0.35 && Math.abs(d.dx) > 16;
      if (Math.abs(d.dx) > 36 || fastFlick) {
        move(d.dx < 0 ? 1 : -1);
      } else {
        snapBack();
        startAutoplay();
      }
    }
  }

  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', () => {
    drag = null;
    stage.classList.remove('dragging');
    snapBack();
    startAutoplay();
  });
  stage.addEventListener('lostpointercapture', endDrag);
  stage.addEventListener('dragstart', (e) => e.preventDefault());

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopAutoplay();
    } else {
      startAutoplay();
    }
  });

  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) {
      stopAutoplay();
      resetDotBars(current, true);
    } else {
      startAutoplay();
    }
  });

  if ('IntersectionObserver' in window && controls) {
    new IntersectionObserver(
      ([entry]) => document.body.classList.toggle('demo-exploring', entry.isIntersecting),
      { threshold: 0 }
    ).observe(controls);
  }

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      syncStageVars();
      for (let i = 0; i < N; i++) {
        applyCardPose(i, wrapSlot(i - current));
      }
    }, 60);
  });

  // Initial layout + start 3s autoplay
  syncStageVars();
  syncMetadata(current);
  setOverlayCopy(current);
  updateTags(-1, current, true);
  for (let i = 0; i < N; i++) {
    applyCardPose(i, wrapSlot(i - current));
  }
  startAutoplay();
})();
