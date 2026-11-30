import { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, forwardRef } from 'react';

const TILES = 8;
const OVERLAP = 2.4;
const DRAG_THRESHOLD = 5;
const SPRING = 112;
const SETTLE_SPEED = 8;
const TO_RAD = Math.PI / 180;

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const wrap = deg => ((((deg + 180) % 360) + 360) % 360) - 180;
const easeOut = t => 1 - Math.pow(1 - t, 4);

const rotateX = (p, deg) => {
  const r = deg * TO_RAD;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c];
};

const rotateY = (p, deg) => {
  const r = deg * TO_RAD;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c];
};

const usePrefersReducedMotion = () => {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const q = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!q) return undefined;
    const update = () => setReduced(q.matches);
    update();
    q.addEventListener?.('change', update);
    return () => q.removeEventListener?.('change', update);
  }, []);
  return reduced;
};

const CircularCarousel3D = forwardRef(function CircularCarousel3D(
  {
    items,
    cardWidth = 300,
    aspectRatio = 0.68,
    gap = 42,
    curve = 0.52,
    tilt = -4,
    perspective = 2300,
    autoplay = 'drift',
    speed = 6.5,
    pausedExternally = false,
    hiddenIndex = null,
    draggable = true,
    momentum = 0.55,
    snap = true,
    pauseOnHover = true,
    parallax = 0.42,
    stretch = 0.5,
    depthFade = 0.36,
    fadeColor = '#f3ece4',
    onChange,
    onSelectLook
  },
  ref
) {
  const count = items.length;
  const reduced = usePrefersReducedMotion();
  const cardW = Math.max(120, cardWidth);
  const cardH = cardW / clamp(aspectRatio, 0.4, 2);
  const step = 360 / count;
  const curveValue = clamp(curve, 0, 1);

  const radius = useMemo(() => {
    const n = Math.max(count, 3);
    const pitch = cardW + gap;
    const chord = pitch / (2 * Math.sin(Math.PI / n));
    const arc = (n * pitch) / (2 * Math.PI);
    return Math.max(chord + (arc - chord) * curveValue, cardW * 0.7);
  }, [count, cardW, gap, curveValue]);

  const tiles = useMemo(() => {
    const total = curveValue > 0.001 ? TILES : 1;
    const length = cardW / total;
    const bend = curveValue > 0.001 ? radius / curveValue : 0;
    return Array.from({ length: total }, (_, index) => {
      const start = index * length - (index > 0 ? OVERLAP / 2 : 0);
      const end = (index + 1) * length + (index < total - 1 ? OVERLAP / 2 : 0);
      const center = (start + end) / 2 - cardW / 2;
      const alpha = bend ? center / bend : 0;
      const shift = bend ? bend * Math.sin(alpha) : center;
      const sink = bend ? bend * (1 - Math.cos(alpha)) : 0;
      const turn = (alpha * 180) / Math.PI;
      return {
        index,
        total,
        start,
        end,
        size: end - start,
        move: `translate3d(${shift}px, 0px, ${-sink}px) rotateY(${turn}deg)`
      };
    });
  }, [cardW, curveValue, radius]);

  const rootRef = useRef(null);
  const stageRef = useRef(null);
  const cameraRef = useRef(null);
  const ringRef = useRef(null);
  const cardRefs = useRef([]);
  const wakeRef = useRef(() => {});
  const measureRef = useRef(() => {});
  const activeRef = useRef(0);

  const [active, setActive] = useState(0);
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [ready, setReady] = useState(false);
  const [dragging, setDragging] = useState(false);
  const readyRef = useRef(false);
  readyRef.current = ready;

  const stateRef = useRef({
    angle: 0,
    velocity: 0,
    target: null,
    dir: -1,
    press: null,
    drag: false,
    hover: false,
    pointer: { inside: false, x: 0, y: 0 },
    yaw: 0,
    pitch: 0,
    intro: null,
    introDone: false,
    holdUntil: 0,
    suppressClick: false,
    wheelTimer: 0,
    fit: 1,
    shift: 0,
    last: 0
  });

  const settingsRef = useRef({});
  settingsRef.current = {
    count,
    step,
    radius,
    tilt,
    perspective,
    cardW,
    cardH,
    autoplay: reduced || pausedExternally ? 'off' : autoplay,
    speed,
    draggable,
    momentum: clamp(momentum, 0, 1),
    snap,
    pauseOnHover,
    parallax: reduced ? 0 : clamp(parallax, 0, 1),
    stretch: reduced ? 0 : clamp(stretch, 0, 1),
    depthFade: clamp(depthFade, 0, 1),
    reduced,
    pausedExternally
  };

  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    let cancelled = false;
    const load = src =>
      new Promise(resolve => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => (img.decode ? img.decode().then(resolve, resolve) : resolve());
        img.onerror = resolve;
        img.src = src;
      });
    Promise.race([
      Promise.all(items.map(it => load(it.src))),
      new Promise(r => setTimeout(r, 1800))
    ]).then(() => {
      if (cancelled) return;
      stateRef.current.introDone = false;
      stateRef.current.intro = null;
      setReady(true);
      wakeRef.current();
    });
    return () => {
      cancelled = true;
    };
  }, [items]);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    const camera = cameraRef.current;
    const ring = ringRef.current;
    if (!root || !stage || !camera || !ring) return undefined;

    const state = stateRef.current;
    let raf = 0;
    let visible = true;

    const nearest = angle => Math.round(angle / settingsRef.current.step) * settingsRef.current.step;

    const measure = () => {
      const s = settingsRef.current;
      const rect = root.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const width = rect.width * 0.92;
      const height = rect.height * 0.83;
      const P = s.perspective;
      let minX = Infinity,
        maxX = -Infinity,
        minY = Infinity,
        maxY = -Infinity;
      const corners = [
        [-s.cardW / 2, -s.cardH / 2],
        [s.cardW / 2, -s.cardH / 2],
        [-s.cardW / 2, s.cardH / 2],
        [s.cardW / 2, s.cardH / 2]
      ];
      for (let a = -180; a <= 180; a += 15) {
        for (const [cx, cy] of corners) {
          let p = rotateX(rotateY([cx, cy, s.radius], a), s.tilt);
          p = [p[0], p[1], p[2] - s.radius];
          if (p[2] >= P * 0.95) continue;
          const k = P / (P - p[2]);
          minX = Math.min(minX, p[0] * k);
          maxX = Math.max(maxX, p[0] * k);
          minY = Math.min(minY, p[1] * k);
          maxY = Math.max(maxY, p[1] * k);
        }
      }
      const fit = Math.min(1, width / Math.max(maxX - minX, 1), height / Math.max(maxY - minY, 1));
      state.fit = fit;
      state.shift = -((minY + maxY) / 2) * fit;
      stage.style.perspective = `${P}px`;
      stage.style.transform = `translate3d(0, ${state.shift}px, 0) scale(${fit})`;
    };
    measureRef.current = measure;

    const advance = (s, dt, now) => {
      if (!state.introDone && readyRef.current) {
        if (!state.intro) {
          if (s.reduced) state.introDone = true;
          else state.intro = { start: now };
        }
        if (state.intro && now - state.intro.start >= 1350) {
          state.intro = null;
          state.introDone = true;
        }
      }

      const paused =
        s.pausedExternally || (s.pauseOnHover && state.hover) || state.drag || now < state.holdUntil;
      const cruise = s.autoplay === 'drift' && !paused && !state.intro ? s.speed * state.dir : 0;
      let busy = Boolean(state.intro) || state.drag;

      if (state.drag || state.intro) {
        state.velocity = state.drag ? state.velocity : 0;
      } else if (state.target !== null) {
        let remaining = dt;
        const damping = 2 * Math.sqrt(SPRING);
        while (remaining > 0) {
          const h = Math.min(remaining, 1 / 240);
          const accel = SPRING * (state.target - state.angle) - damping * state.velocity;
          state.velocity += accel * h;
          state.angle += state.velocity * h;
          remaining -= h;
        }
        if (Math.abs(state.target - state.angle) < 0.01 && Math.abs(state.velocity) < 0.04) {
          state.angle = state.target;
          state.velocity = 0;
          state.target = null;
        }
        busy = true;
      } else {
        const tau = 0.2 + s.momentum * 1.35;
        state.velocity += (cruise - state.velocity) * (1 - Math.exp(-dt / tau));
        state.angle += state.velocity * dt;
        if (cruise === 0 && s.snap && !s.pausedExternally && Math.abs(state.velocity) < SETTLE_SPEED) {
          const target = nearest(state.angle);
          if (Math.abs(target - state.angle) > 0.05) state.target = target;
        }
        busy = busy || cruise !== 0 || Math.abs(state.velocity) > 0.02 || state.target !== null;
      }

      if (now < state.holdUntil && !s.pausedExternally) busy = true;

      const ease = 1 - Math.exp(-dt / 0.3);
      const aimYaw = state.pointer.inside && !s.pausedExternally ? state.pointer.x * s.parallax * 8 : 0;
      const aimPitch = state.pointer.inside && !s.pausedExternally ? -state.pointer.y * s.parallax * 5 : 0;
      state.yaw += (aimYaw - state.yaw) * ease;
      state.pitch += (aimPitch - state.pitch) * ease;
      if (Math.abs(aimYaw - state.yaw) > 0.01 || Math.abs(aimPitch - state.pitch) > 0.01) busy = true;

      return busy;
    };

    const render = (s, now) => {
      const elapsed = state.intro ? now - state.intro.start : 0;
      const swell = 1 + s.stretch * 0.1 * Math.min(1, Math.abs(state.velocity) / 360);
      const spinOffset = state.intro ? -28 * (1 - easeOut(clamp(elapsed / 1350, 0, 1))) : 0;
      const angle = state.angle + spinOffset;
      const R = s.radius * swell;

      // Subtle living breathing sway when idle and not reduced
      const breath = !s.reduced && !s.pausedExternally ? Math.sin(now * 0.00085) * 0.65 : 0;

      camera.style.transform = `translate3d(0, 0, ${-R}px) rotateX(${(s.tilt + state.pitch + breath).toFixed(3)}deg) rotateY(${state.yaw.toFixed(3)}deg)`;
      ring.style.transform = `rotateY(${angle.toFixed(3)}deg)`;

      for (let index = 0; index < s.count; index++) {
        const card = cardRefs.current[index];
        if (!card) continue;
        const base = index * s.step;
        const reach = Math.abs(wrap(base + state.angle));
        let radiusMult = 1;
        if (state.intro) {
          const delay = (reach / 180) * 340;
          const p = easeOut(clamp((elapsed - delay) / 960, 0, 1));
          radiusMult = 1 + 0.52 * (1 - p);
        }
        const world = wrap(base + angle);
        const facing = Math.cos(world * TO_RAD); // 1 at front, -1 at back
        const frontBoost = Math.max(0, (facing - 0.72) / 0.28);
        const floatY = !s.reduced && !s.pausedExternally ? Math.sin(now * 0.0014 + index * 1.15) * 3.5 : 0;
        const r = R * radiusMult + frontBoost * 18;

        card.style.transform = `rotateY(${base}deg) translateZ(${r.toFixed(2)}px) translateY(${floatY.toFixed(2)}px)`;
        const fade = s.depthFade * Math.pow((1 - facing) / 2, 1.2);
        card.style.setProperty('--cc-depth', fade.toFixed(3));
        card.style.setProperty('--cc-front', frontBoost.toFixed(3));
        card.dataset.front = facing > 0.78 ? 'true' : 'false';
      }

      const idx = ((Math.round(-state.angle / s.step) % s.count) + s.count) % s.count || 0;
      if (idx !== activeRef.current) {
        activeRef.current = idx;
        setActive(idx);
        onChangeRef.current?.(idx);
      }
    };

    const frame = now => {
      raf = 0;
      const s = settingsRef.current;
      const dt = state.last ? Math.min((now - state.last) / 1000, 0.05) : 1 / 60;
      state.last = now;
      const busy = advance(s, dt, now);
      render(s, now);
      if (busy && visible && !document.hidden) raf = requestAnimationFrame(frame);
      else state.last = 0;
    };

    const wake = () => {
      if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
    };
    wakeRef.current = wake;

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
        state.last = 0;
      } else wake();
    };

    const ro = new ResizeObserver(() => {
      measure();
      wake();
    });
    ro.observe(root);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
      else {
        cancelAnimationFrame(raf);
        raf = 0;
        state.last = 0;
      }
    });
    io.observe(root);

    const onWheel = event => {
      const s = settingsRef.current;
      if (!s.draggable || s.pausedExternally) return;
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : 0;
      if (!delta) return;
      event.preventDefault();
      const perPixel = 180 / (Math.PI * s.radius * state.fit);
      state.target = null;
      state.angle -= delta * perPixel;
      state.velocity = -delta * perPixel * 28;
      state.holdUntil = performance.now() + 2400;
      clearTimeout(state.wheelTimer);
      state.wheelTimer = setTimeout(() => {
        if (settingsRef.current.snap) state.target = nearest(state.angle + state.velocity * 0.12);
        wake();
      }, 150);
      wake();
    };

    root.addEventListener('wheel', onWheel, { passive: false });
    document.addEventListener('visibilitychange', onVisibility);

    measure();
    render(settingsRef.current, performance.now());
    wake();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      clearTimeout(state.wheelTimer);
      root.removeEventListener('wheel', onWheel);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  useLayoutEffect(() => {
    measureRef.current();
    wakeRef.current();
  }, [radius, cardW, cardH, tilt, perspective, count]);

  useEffect(() => {
    wakeRef.current();
  }, [autoplay, pausedExternally, speed]);

  const focusIndex = useCallback(index => {
    const state = stateRef.current;
    const s = settingsRef.current;
    let target = -index * s.step;
    target += 360 * Math.round((state.angle - target) / 360);
    state.target = target;
    state.holdUntil = performance.now() + 3600;
    wakeRef.current();
  }, []);

  const stepBy = useCallback(delta => {
    const state = stateRef.current;
    const s = settingsRef.current;
    const base = state.target ?? Math.round(state.angle / s.step) * s.step;
    state.target = base - delta * s.step;
    state.holdUntil = performance.now() + 3600;
    wakeRef.current();
  }, []);

  const getCardRect = useCallback(index => {
    const card = cardRefs.current[index];
    if (!card) return null;
    // Measure union of front tile rects for exact 3D projected screen bounds
    const tilesEls = card.querySelectorAll('.cc3d__tile--front');
    if (!tilesEls.length) return card.getBoundingClientRect();
    let left = Infinity,
      top = Infinity,
      right = -Infinity,
      bottom = -Infinity;
    tilesEls.forEach(t => {
      const r = t.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) return;
      left = Math.min(left, r.left);
      top = Math.min(top, r.top);
      right = Math.max(right, r.right);
      bottom = Math.max(bottom, r.bottom);
    });
    if (!Number.isFinite(left)) return null;
    return { left, top, width: right - left, height: bottom - top, right, bottom };
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      focusIndex,
      stepBy,
      getCardRect,
      getActive: () => activeRef.current
    }),
    [focusIndex, stepBy, getCardRect]
  );

  const updatePointer = event => {
    const rect = rootRef.current.getBoundingClientRect();
    const pointer = stateRef.current.pointer;
    pointer.x = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
    pointer.y = clamp(((event.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
  };

  const handlePointerDown = event => {
    const state = stateRef.current;
    state.suppressClick = false;
    if (!draggable || pausedExternally || event.button !== 0) return;
    state.press = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      angle: state.angle,
      moved: false,
      origin: 0,
      samples: [{ time: performance.now(), angle: state.angle }]
    };
  };

  const handlePointerMove = event => {
    const state = stateRef.current;
    if (event.pointerType === 'mouse') {
      state.pointer.inside = true;
      updatePointer(event);
    }
    const press = state.press;
    if (!press || press.id !== event.pointerId) {
      wakeRef.current();
      return;
    }
    const s = settingsRef.current;
    const delta = event.clientX - press.x;
    const cross = event.clientY - press.y;
    if (!press.moved) {
      if (Math.abs(delta) < DRAG_THRESHOLD) return;
      if (Math.abs(cross) > Math.abs(delta) * 1.2 && event.pointerType !== 'mouse') {
        state.press = null;
        return;
      }
      press.moved = true;
      press.origin = delta;
      state.drag = true;
      state.target = null;
      state.velocity = 0;
      setDragging(true);
      try {
        rootRef.current.setPointerCapture(event.pointerId);
      } catch {}
    }
    const perPixel = 180 / (Math.PI * s.radius * state.fit);
    state.angle = press.angle + (delta - press.origin) * perPixel;
    const now = performance.now();
    press.samples.push({ time: now, angle: state.angle });
    while (press.samples.length > 2 && now - press.samples[0].time > 110) press.samples.shift();
    wakeRef.current();
  };

  const releasePointer = event => {
    const state = stateRef.current;
    const press = state.press;
    if (!press || press.id !== event.pointerId) return;
    state.press = null;
    if (!press.moved) return;
    state.drag = false;
    setDragging(false);
    state.suppressClick = true;
    const s = settingsRef.current;
    const first = press.samples[0];
    const last = press.samples[press.samples.length - 1];
    const span = (last.time - first.time) / 1000;
    const velocity = span > 0.008 ? clamp((last.angle - first.angle) / span, -1200, 1200) : 0;
    state.velocity = velocity;
    state.holdUntil = performance.now() + 2600;
    if (Math.abs(velocity) > 50) state.dir = Math.sign(velocity);
    if (s.snap) {
      const tau = 0.2 + s.momentum * 1.35;
      state.target = Math.round((state.angle + velocity * tau * 0.45) / s.step) * s.step;
    }
    wakeRef.current();
  };

  const handleClick = event => {
    const state = stateRef.current;
    if (state.suppressClick) {
      state.suppressClick = false;
      return;
    }
    const card = event.target.closest?.('[data-cc-index]');
    if (!card) return;
    const index = Number(card.getAttribute('data-cc-index'));
    const rect = getCardRect(index);
    focusIndex(index);
    onSelectLook?.(index, rect);
  };

  const handleKeyDown = event => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      stepBy(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      stepBy(-1);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      const idx = activeRef.current;
      onSelectLook?.(idx, getCardRect(idx));
    }
  };

  const renderTile = (item, tile, back, index) => {
    const offset = back ? cardW - tile.end : tile.start;
    const size = tile.size;
    return (
      <div
        key={`${back ? 'b' : 'f'}${tile.index}`}
        className={`cc3d__tile ${back ? 'cc3d__tile--back' : 'cc3d__tile--front'}`}
        style={{
          left: -size / 2,
          top: -cardH / 2,
          width: size,
          height: cardH,
          transform: tile.move + (back ? ' rotateY(180deg)' : '')
        }}
        aria-hidden="true"
      >
        <div className="cc3d__frame" style={{ height: cardH }}>
          <img
            className="cc3d__photo"
            src={item.src}
            alt=""
            draggable={false}
            decoding="async"
            style={{ left: -offset, top: 0, width: cardW, height: cardH }}
          />
          {!back && (
            <div
              className="cc3d__editorial-plate"
              style={{ left: -offset, width: cardW }}
            >
              <span className="cc3d__plate-num">LOOK {item.code}</span>
              <strong className="cc3d__plate-title">{item.title}</strong>
              <span className="cc3d__plate-cue">Abrir look ↗</span>
            </div>
          )}
          {back && <div className="cc3d__inner" />}
          <div className="cc3d__shade" />
        </div>
      </div>
    );
  };

  return (
    <div
      ref={rootRef}
      className={`cc3d ${pausedExternally ? 'cc3d--recessed' : ''}`}
      style={{ '--cc-fade': fadeColor }}
      role="region"
      aria-roledescription="carrusel 3D"
      aria-label="Carrusel 3D interactivo de outfits Forma. Tocá cualquier look para abrirlo en pantalla."
      tabIndex={0}
      data-ready={ready ? '' : undefined}
      data-draggable={draggable ? '' : undefined}
      data-dragging={dragging ? '' : undefined}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={releasePointer}
      onPointerCancel={releasePointer}
      onPointerEnter={e => {
        if (e.pointerType !== 'mouse') return;
        stateRef.current.hover = true;
        wakeRef.current();
      }}
      onPointerLeave={e => {
        if (e.pointerType === 'mouse') {
          stateRef.current.hover = false;
          stateRef.current.pointer.inside = false;
          setHoveredIdx(null);
        }
        wakeRef.current();
      }}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      <div className="cc3d__view">
        <div ref={stageRef} className="cc3d__stage">
          <div ref={cameraRef} className="cc3d__camera">
            <div ref={ringRef} className="cc3d__ring">
              {items.map((item, index) => (
                <div
                  key={item.code}
                  ref={el => {
                    cardRefs.current[index] = el;
                  }}
                  className={`cc3d__card ${hoveredIdx === index ? 'is-hovered' : ''} ${hiddenIndex === index ? 'is-popped-out' : ''}`}
                  data-cc-index={index}
                  onPointerEnter={() => setHoveredIdx(index)}
                  onPointerLeave={() => setHoveredIdx(cur => (cur === index ? null : cur))}
                  role="button"
                  aria-label={`Abrir look ${item.code}: ${item.title}`}
                >
                  {tiles.map(tile => renderTile(item, tile, false, index))}
                  {tiles.map(tile => renderTile(item, tile, true, index))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="cc3d__live" aria-live="polite" aria-atomic="true">
        {`Look ${items[active]?.code}: ${items[active]?.title}`}
      </div>
    </div>
  );
});

export default CircularCarousel3D;
