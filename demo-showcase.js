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
  const HALF_N = N / 2;
  const AUTOPLAY_MS = 3000;
  const DRAG_THRESHOLD = 11;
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

  const modIndex = (v) => ((Math.round(v) % N) + N) % N;

  function wrapDelta(delta) {
    let d = ((delta % N) + N) % N;
    if (d > HALF_N) d -= N;
    return d;
  }

  let current = Math.min(2, N - 1);
  // Single continuous phase driving all 5 cards cleanly with zero abrupt wrap jumps
  const motion = { pos: current };
  let glideTween = null;
  let metrics = computeMetrics();

  let hovering = false;
  let focused = false;
  let drag = null;
  let dragRaf = 0;
  let suppressClick = false;
  let suppressTimer = 0;
  let autoplayTimer = 0;
  let progressTween = null;

  function computeMetrics() {
    const sw = Math.max(260, stage.clientWidth || 1000);
    const sh = Math.max(360, stage.clientHeight || 560);

    if (sw <= 600) {
      const cardW = Math.round(Math.min(232, Math.max(178, sw * 0.6), sh * 0.48));
      const cardH = Math.round(cardW * 1.58);
      const perspective = Math.round(cardW * 3.85);
      return {
        cardW,
        cardH,
        perspective,
        copyInset: 0.42,
        dragUnit: cardW * 1.05,
        knots: [0, 1, 2, 2.5],
        x: [0, cardW * 1.07, cardW * 1.84, cardW * 2.18],
        z: [0, -cardW * 0.54, -cardW * 1.14, -cardW * 1.48],
        ry: [0, 29, 43, 50],
        scale: [1, 0.9, 0.78, 0.7],
        shade: [0, 0.14, 0.26, 0.42],
        opacity: [1, 0.92, 0.62, 0],
      };
    }

    if (sw < 980) {
      const cardW = Math.round(Math.min(226, Math.max(172, sw * 0.265), sh * 0.445));
      const cardH = Math.round(cardW * 1.6);
      const perspective = Math.round(cardW * 4.2);
      return {
        cardW,
        cardH,
        perspective,
        copyInset: 0.42,
        dragUnit: cardW * 1.12,
        knots: [0, 1, 2, 2.5],
        x: [0, cardW * 1.08, cardW * 2.16, cardW * 2.54],
        z: [0, -cardW * 0.56, -cardW * 1.12, -cardW * 1.5],
        ry: [0, 27, 42, 49],
        scale: [1, 0.94, 0.86, 0.76],
        shade: [0, 0.1, 0.2, 0.36],
        opacity: [1, 0.94, 0.8, 0],
      };
    }

    const cardW = Math.round(Math.min(266, Math.max(206, sw * 0.205), sh * 0.445));
    const cardH = Math.round(cardW * 1.6);
    const perspective = Math.round(cardW * 4.25);
    return {
      cardW,
      cardH,
      perspective,
      copyInset: 0.42,
      dragUnit: cardW * 1.16,
      knots: [0, 1, 2, 2.5],
      x: [0, cardW * 1.09, cardW * 2.22, cardW * 2.62],
      z: [0, -cardW * 0.56, -cardW * 1.12, -cardW * 1.52],
      ry: [0, 27, 43, 50],
      scale: [1, 0.94, 0.86, 0.76],
      shade: [0, 0.08, 0.18, 0.34],
      opacity: [1, 0.94, 0.8, 0],
    };
  }

  function syncStageVars() {
    metrics = computeMetrics();
    stage.style.setProperty('--card-w', `${metrics.cardW}px`);
    stage.style.setProperty('--card-h', `${metrics.cardH}px`);
    stage.style.setProperty('--demo-perspective', `${metrics.perspective}px`);
    stage.style.setProperty('--copy-inset', String(metrics.copyInset));
  }

  // Smooth Hermite interpolation across knots so motion never feels angular
  function sampleKnots(absVal, values) {
    const k = metrics.knots;
    if (absVal <= k[0]) return values[0];
    const last = k.length - 1;
    if (absVal >= k[last]) return values[last];
    for (let i = 0; i < last; i++) {
      if (absVal <= k[i + 1]) {
        const u = (absVal - k[i]) / (k[i + 1] - k[i]);
        // Smoothstep blending near extremes for silky fade/arc transitions
        const s = i === last - 1 ? u * u * (3 - 2 * u) : u;
        return values[i] + (values[i + 1] - values[i]) * s;
      }
    }
    return values[last];
  }

  function renderAll(pos) {
    for (let i = 0; i < N; i++) {
      const slot = wrapDelta(i - pos);
      const abs = Math.abs(slot);
      const sign = slot < 0 ? -1 : slot > 0 ? 1 : 0;

      const x = sign * sampleKnots(abs, metrics.x);
      const z = sampleKnots(abs, metrics.z);
      const ry = -sign * sampleKnots(abs, metrics.ry);
      const scale = sampleKnots(abs, metrics.scale);
      const shade = sampleKnots(abs, metrics.shade);
      const opacity = sampleKnots(abs, metrics.opacity);
      const zIndex = Math.round(50 - abs * 14);

      const item = cardMeta[i];
      item.el.style.transform = `translate3d(${x.toFixed(2)}px, 0px, ${z.toFixed(2)}px) rotateY(${ry.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      item.el.style.opacity = opacity.toFixed(3);
      item.el.style.zIndex = String(zIndex);
      item.el.style.pointerEvents = opacity < 0.08 ? 'none' : 'auto';
      if (item.shade) {
        item.shade.style.opacity = shade.toFixed(3);
      }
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
          { opacity: 1, y: 0, delay: 0.2, duration: 0.32, ease: 'power2.out', overwrite: true }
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
      stack.style.transform = '';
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
        x: -direction * 26,
        opacity: 0,
        filter: 'blur(4px)',
        duration: 0.22,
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
      { x: direction * 22, opacity: 0, filter: 'blur(4px)' },
      {
        x: 0,
        opacity: 1,
        filter: 'blur(0px)',
        duration: 0.42,
        delay: 0.14,
        stagger: 0.03,
        ease: 'power3.out',
        clearProps: 'filter,transform',
        overwrite: true,
      }
    );
  }

  /* Autoplay (3s) — pauses smoothly on hover, focus, or active drag */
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
    if (reducedMotion.matches || document.hidden || hovering || focused || (drag && drag.active)) {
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
      if (!document.hidden && !hovering && !focused && !(drag && drag.active)) {
        glideToPosition(Math.round(motion.pos) + 1, 0.72);
      }
    }, AUTOPLAY_MS);
  }

  function glideToPosition(targetPos, duration = 0.64, instant = false) {
    if (glideTween) {
      glideTween.kill();
      glideTween = null;
    }

    const nextIndex = modIndex(targetPos);
    const prevIndex = current;
    const dir = targetPos >= motion.pos ? 1 : -1;
    const noAnim = instant || reducedMotion.matches || !gsapLib;

    current = nextIndex;
    syncMetadata(nextIndex);

    if (nextIndex !== prevIndex || instant) {
      updateTags(prevIndex, nextIndex, noAnim);
      animateOverlayCopy(nextIndex, dir, noAnim);
    } else {
      const stack = overlay?.querySelector('.demo-copy-stack:not(.is-outgoing)');
      if (stack) {
        if (gsapLib && !noAnim) {
          gsapLib.to(stack, { opacity: 1, x: 0, duration: 0.3, ease: 'power2.out', overwrite: true });
        } else {
          stack.style.opacity = '1';
          stack.style.transform = '';
        }
      }
    }

    if (noAnim) {
      motion.pos = nextIndex;
      renderAll(motion.pos);
      startAutoplay();
      return;
    }

    const dist = Math.abs(targetPos - motion.pos);
    const dur = Math.max(0.32, Math.min(0.78, duration * (0.62 + Math.min(dist, 2) * 0.25)));

    glideTween = gsapLib.to(motion, {
      pos: targetPos,
      duration: dur,
      ease: 'power3.out',
      onUpdate: () => renderAll(motion.pos),
      onComplete: () => {
        // Normalize integer phase cleanly without any visual shift
        motion.pos = nextIndex;
        renderAll(motion.pos);
        glideTween = null;
      },
    });

    startAutoplay();
  }

  function goToIndex(targetIndex, instant = false) {
    const clean = ((targetIndex % N) + N) % N;
    const delta = wrapDelta(clean - motion.pos);
    glideToPosition(motion.pos + delta, 0.64, instant);
  }

  function move(step) {
    const base = Math.round(motion.pos);
    glideToPosition(base + step, 0.64);
  }

  // Indicator dots
  dots.forEach((dot) => {
    dot.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = Number(dot.dataset.carouselDot);
      if (!Number.isNaN(idx)) goToIndex(idx);
    });
  });

  // Clicking ANY side demo smoothly brings it to the front; clicking the centered demo enters it
  cards.forEach((card, index) => {
    card.addEventListener('click', (e) => {
      if (suppressClick) {
        e.preventDefault();
        suppressClick = false;
        return;
      }
      if (index !== current) {
        e.preventDefault();
        goToIndex(index);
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

  // Pause autoplay smoothly while hovering or focusing the stage
  stage.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'mouse') return;
    hovering = true;
    stopAutoplay();
    resetDotBars(current, true);
  });

  stage.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'mouse') return;
    hovering = false;
    startAutoplay();
  });

  stage.addEventListener('focusin', () => {
    focused = true;
    stopAutoplay();
    resetDotBars(current, true);
  });

  stage.addEventListener('focusout', (e) => {
    if (!stage.contains(e.relatedTarget)) {
      focused = false;
      startAutoplay();
    }
  });

  // Silky damped continuous drag loop
  function tickDrag() {
    dragRaf = 0;
    if (!drag || !drag.active) return;

    const diff = drag.targetPos - motion.pos;
    motion.pos += diff * 0.28;
    renderAll(motion.pos);

    // Subtle real-time overlay fade proportional to distance from active slot
    const nearestSlot = Math.round(motion.pos);
    const distFromCenter = Math.abs(motion.pos - nearestSlot);
    const stack = overlay?.querySelector('.demo-copy-stack:not(.is-outgoing)');
    if (stack) {
      const fade = Math.max(0.18, 1 - distFromCenter * 1.4);
      stack.style.opacity = fade.toFixed(3);
      stack.style.transform = `translate3d(${((nearestSlot - motion.pos) * 32).toFixed(1)}px, 0, 0)`;
    }

    // Update live highlight if dragged past halfway to a neighbor
    const liveIdx = modIndex(motion.pos);
    if (liveIdx !== current) {
      const prev = current;
      current = liveIdx;
      syncMetadata(liveIdx);
      setOverlayCopy(liveIdx);
      updateTags(prev, liveIdx, true);
    }

    if (Math.abs(diff) > 0.0008) {
      dragRaf = requestAnimationFrame(tickDrag);
    }
  }

  function scheduleDragTick() {
    if (!dragRaf) dragRaf = requestAnimationFrame(tickDrag);
  }

  // Pointer & touch drag
  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (e.target.closest('.demo-dots')) return;

    drag = {
      x: e.clientX,
      y: e.clientY,
      lastX: e.clientX,
      lastTime: performance.now(),
      vxSlots: 0,
      id: e.pointerId,
      active: false,
      startPos: motion.pos,
      targetPos: motion.pos,
      originCard: e.target.closest('.demo-door'),
    };
  });

  stage.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;

    if (!drag.active) {
      if (Math.abs(dy) > Math.abs(dx) * 1.1 && Math.abs(dy) > 10) {
        drag = null;
        return;
      }
      if (Math.abs(dx) > DRAG_THRESHOLD) {
        drag.active = true;
        stopAutoplay();
        if (glideTween) {
          glideTween.kill();
          glideTween = null;
        }
        drag.startPos = motion.pos;
        drag.x = e.clientX;
        drag.lastX = e.clientX;
        drag.lastTime = performance.now();
        stage.classList.add('dragging');
        try {
          stage.setPointerCapture(e.pointerId);
        } catch {}
      }
    }

    if (!drag.active) return;

    const now = performance.now();
    const dt = Math.max(4, now - drag.lastTime);
    const stepSlots = -(e.clientX - drag.lastX) / metrics.dragUnit;
    const instVel = (stepSlots / dt) * 1000; // slots per second
    drag.vxSlots = drag.vxSlots * 0.65 + instVel * 0.35;
    drag.lastX = e.clientX;
    drag.lastTime = now;

    drag.targetPos = drag.startPos - (e.clientX - drag.x) / metrics.dragUnit;
    scheduleDragTick();
  });

  function endDrag() {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (dragRaf) {
      cancelAnimationFrame(dragRaf);
      dragRaf = 0;
    }
    stage.classList.remove('dragging');
    try {
      if (stage.hasPointerCapture(d.id)) stage.releasePointerCapture(d.id);
    } catch {}

    if (d.active) {
      suppressClick = true;
      clearTimeout(suppressTimer);
      suppressTimer = setTimeout(() => {
        suppressClick = false;
      }, 120);

      // Smooth momentum projection: fast flick advances naturally, slow drag settles to nearest card
      const projected = d.targetPos + Math.max(-1.25, Math.min(1.25, d.vxSlots * 0.18));
      const snapPos = Math.round(projected);
      glideToPosition(snapPos, 0.56);
    }
  }

  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('lostpointercapture', endDrag);
  stage.addEventListener('dragstart', (e) => e.preventDefault());

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopAutoplay();
    else startAutoplay();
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
      renderAll(motion.pos);
    }, 60);
  });

  // Initial layout + start 3s autoplay
  syncStageVars();
  syncMetadata(current);
  setOverlayCopy(current);
  updateTags(-1, current, true);
  renderAll(motion.pos);
  startAutoplay();
})();
