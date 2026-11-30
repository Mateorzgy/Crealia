import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';

const DRAG_THRESHOLD = 11;

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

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

/**
 * Compute exact pixel rectangle rendered by an <img> with object-fit: contain,
 * including letterboxing margins so SVG garment polygons align precisely on any viewport/resize.
 */
function computeContainedRect(containerW, containerH, naturalW, naturalH) {
  if (!containerW || !containerH || !naturalW || !naturalH) {
    return { left: 0, top: 0, width: containerW, height: containerH };
  }
  const boxRatio = containerW / containerH;
  const imgRatio = naturalW / naturalH;
  let width, height;
  if (imgRatio > boxRatio) {
    width = containerW;
    height = containerW / imgRatio;
  } else {
    height = containerH;
    width = containerH * imgRatio;
  }
  const left = (containerW - width) / 2;
  // object-position: center bottom aligns all feet on the exact same studio floor line
  const top = containerH - height;
  return { left, top, width, height };
}

/**
 * Billboard Orbital Silhouette Carousel:
 * - Renders 6 full-body transparent PNG silhouettes with ZERO cards, ZERO tiles, ZERO frames.
 * - Always billboard-oriented toward the camera (never edge-on flat panels or mirrored backs).
 * - Smooth orbital depth via elliptical X/Y, scale, z-index, atmospheric fade, and contact shadows.
 * - Active front silhouette exposes precision object-fit:contain polygon hit areas directly on stage.
 */
const CircularCarousel3D = forwardRef(function CircularCarousel3D(
  {
    items,
    autoplay = true,
    pausedExternally = false,
    activeGarmentId = null,
    selectedGarmentId = null,
    showIntroGuide = false,
    onChange,
    onGarmentHover,
    onGarmentClick,
    onInteract
  },
  ref
) {
  const count = items.length;
  const reduced = usePrefersReducedMotion();

  const stageRef = useRef(null);
  const itemRefs = useRef([]);
  const activeImgBoxRef = useRef(null);
  const activeImgRef = useRef(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const [active, setActive] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [containRect, setContainRect] = useState(null);

  const activeRef = useRef(0);
  const stateRef = useRef({
    pos: 0, // continuous circular index (0..count)
    targetPos: null,
    velocity: 0,
    hover: false,
    focused: false,
    drag: null,
    suppressClick: false,
    holdUntil: 0,
    lastTime: 0,
    width: 1000,
    height: 540
  });

  const cfgRef = useRef({});
  cfgRef.current = {
    count,
    reduced,
    autoplay: autoplay && !reduced && !pausedExternally,
    pausedExternally
  };

  const wakeRef = useRef(() => {});

  const wrapDelta = useCallback(
    delta => {
      let d = ((delta % count) + count) % count;
      if (d > count / 2) d -= count;
      return d;
    },
    [count]
  );

  // Measure active silhouette's exact rendered object-fit:contain box for pixel-accurate polygons
  const measureActiveContain = useCallback(() => {
    const box = activeImgBoxRef.current;
    const img = activeImgRef.current;
    if (!box) return;
    const cw = box.clientWidth;
    const ch = box.clientHeight;
    const nw = img?.naturalWidth || 1024;
    const nh = img?.naturalHeight || 1536;
    if (cw > 0 && ch > 0) {
      setContainRect(computeContainedRect(cw, ch, nw, nh));
    }
  }, []);

  useLayoutEffect(() => {
    measureActiveContain();
    const box = activeImgBoxRef.current;
    if (!box) return undefined;
    const ro = new ResizeObserver(measureActiveContain);
    ro.observe(box);
    window.addEventListener('resize', measureActiveContain);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measureActiveContain);
    };
  }, [active, measureActiveContain]);

  // Orbital animation loop
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    const st = stateRef.current;
    let raf = 0;
    let visible = true;

    const measureStage = () => {
      const r = stage.getBoundingClientRect();
      st.width = Math.max(300, r.width);
      st.height = Math.max(360, r.height);
    };

    const renderOrbit = () => {
      const n = cfgRef.current.count;
      const small = st.width < 680;
      const radiusX = small ? st.width * 0.41 : Math.min(st.width * 0.4, 460);
      const liftY = small ? 30 : 48;

      for (let i = 0; i < n; i++) {
        const el = itemRefs.current[i];
        if (!el) continue;
        const delta = wrapDelta(i - st.pos);
        const theta = (delta / n) * Math.PI * 2; // 0 at front, ±PI at back
        const sinT = Math.sin(theta);
        const cosT = Math.cos(theta); // +1 front, -1 back
        const depth = (cosT + 1) / 2; // 1 front, 0 back

        // True perspective foreshortening: back-side silhouettes sit cleanly in the
        // open corridors between front & flanks, while dead-back (180°) dissolves
        // completely so zero ghost limbs ever poke behind the active center silhouette.
        const foreshorten = 0.36 + 0.64 * depth;
        const x = sinT * radiusX * foreshorten;
        const y = -(1 - depth) * liftY;
        const scale = small
          ? 0.56 + 0.44 * Math.pow(depth, 1.05)
          : 0.58 + 0.42 * Math.pow(depth, 1.05);

        let opacity;
        const hideCutoff = small ? 0.42 : 0.14;
        if (depth < hideCutoff) {
          opacity = 0;
        } else {
          const norm = (depth - hideCutoff) / (1 - hideCutoff);
          opacity = small
            ? 0.22 + 0.78 * Math.pow(norm, 1.2)
            : 0.24 + 0.76 * Math.pow(norm, 1.35);
        }

        const zIndex = Math.round(10 + depth * 40);

        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.pointerEvents = opacity < 0.08 ? 'none' : 'auto';
        el.style.zIndex = String(zIndex);
        el.style.setProperty('--sil-depth', depth.toFixed(3));
        el.dataset.front = Math.abs(delta) < 0.28 ? 'true' : 'false';
      }

      const idx = ((Math.round(st.pos) % n) + n) % n;
      if (idx !== activeRef.current) {
        activeRef.current = idx;
        setActive(idx);
        onChangeRef.current?.(idx);
      }
    };

    const stepFrame = now => {
      raf = 0;
      const cfg = cfgRef.current;
      const dt = st.lastTime ? Math.min((now - st.lastTime) / 1000, 0.05) : 1 / 60;
      st.lastTime = now;

      let busy = false;
      const isPaused =
        cfg.pausedExternally || st.hover || st.focused || Boolean(st.drag?.active) || now < st.holdUntil;

      if (st.drag?.active) {
        const diff = st.drag.targetPos - st.pos;
        st.pos += diff * 0.28;
        busy = true;
      } else if (st.targetPos !== null) {
        const diff = st.targetPos - st.pos;
        if (Math.abs(diff) < 0.0015 && Math.abs(st.velocity) < 0.01) {
          st.pos = st.targetPos;
          st.targetPos = null;
          st.velocity = 0;
        } else {
          // Critically damped spring for silky snap with zero bounce/jank
          const k = 76;
          const d = 2 * Math.sqrt(k);
          const acc = k * diff - d * st.velocity;
          st.velocity += acc * dt;
          st.pos += st.velocity * dt;
          busy = true;
        }
      } else if (cfg.autoplay && !isPaused) {
        // Gentle orbital cruise (~0.135 looks/sec)
        st.pos += 0.135 * dt;
        busy = true;
      } else if (now < st.holdUntil && cfg.autoplay && !cfg.pausedExternally) {
        busy = true;
      }

      renderOrbit();
      if (busy && visible && !document.hidden) {
        raf = requestAnimationFrame(stepFrame);
      } else {
        st.lastTime = 0;
      }
    };

    const wake = () => {
      if (!raf && visible && !document.hidden) raf = requestAnimationFrame(stepFrame);
    };
    wakeRef.current = wake;

    const ro = new ResizeObserver(() => {
      measureStage();
      renderOrbit();
      measureActiveContain();
    });
    ro.observe(stage);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
      else {
        cancelAnimationFrame(raf);
        raf = 0;
        st.lastTime = 0;
      }
    });
    io.observe(stage);

    const onVis = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
        st.lastTime = 0;
      } else wake();
    };
    document.addEventListener('visibilitychange', onVis);

    measureStage();
    renderOrbit();
    wake();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [wrapDelta, measureActiveContain]);

  useEffect(() => {
    wakeRef.current();
  }, [autoplay, pausedExternally]);

  const focusIndex = useCallback(
    index => {
      const st = stateRef.current;
      const clean = ((index % count) + count) % count;
      const delta = wrapDelta(clean - st.pos);
      if (cfgRef.current.reduced) {
        st.pos = clean;
        st.targetPos = null;
        st.velocity = 0;
      } else {
        st.targetPos = st.pos + delta;
        st.velocity = 0;
      }
      st.holdUntil = performance.now() + 4200;
      wakeRef.current();
    },
    [count, wrapDelta]
  );

  const stepBy = useCallback(
    delta => {
      const st = stateRef.current;
      const base = st.targetPos ?? Math.round(st.pos);
      if (cfgRef.current.reduced) {
        st.pos = ((base + delta) % count + count) % count;
        st.targetPos = null;
      } else {
        st.targetPos = base + delta;
        st.velocity = 0;
      }
      st.holdUntil = performance.now() + 4200;
      wakeRef.current();
    },
    [count]
  );

  useImperativeHandle(
    ref,
    () => ({
      focusIndex,
      stepBy,
      getActive: () => activeRef.current
    }),
    [focusIndex, stepBy]
  );

  // Touch & mouse horizontal drag (never blocks vertical mobile scroll)
  const handlePointerDown = e => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const st = stateRef.current;
    st.suppressClick = false;
    st.drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      lastX: e.clientX,
      lastTime: performance.now(),
      vx: 0,
      startPos: st.pos,
      targetPos: st.pos,
      active: false
    };
  };

  const handlePointerMove = e => {
    const st = stateRef.current;
    const d = st.drag;
    if (!d || d.id !== e.pointerId) return;

    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;

    if (!d.active) {
      // Yield cleanly to vertical page scroll on touch devices
      if (Math.abs(dy) > Math.abs(dx) * 1.05 && Math.abs(dy) > 9) {
        st.drag = null;
        return;
      }
      if (Math.abs(dx) < DRAG_THRESHOLD) return;
      d.active = true;
      d.x = e.clientX;
      d.lastX = e.clientX;
      d.lastTime = performance.now();
      d.startPos = st.pos;
      st.targetPos = null;
      st.velocity = 0;
      setDragging(true);
      onInteract?.();
      try {
        stageRef.current?.setPointerCapture(e.pointerId);
      } catch {}
    }

    const dragUnit = Math.max(160, st.width * 0.24);
    const now = performance.now();
    const dt = Math.max(4, now - d.lastTime);
    const step = -(e.clientX - d.lastX) / dragUnit;
    d.vx = d.vx * 0.65 + ((step / dt) * 1000) * 0.35;
    d.lastX = e.clientX;
    d.lastTime = now;
    d.targetPos = d.startPos - (e.clientX - d.x) / dragUnit;
    wakeRef.current();
  };

  const finishDrag = e => {
    const st = stateRef.current;
    const d = st.drag;
    if (!d || (e && d.id !== e.pointerId)) return;
    st.drag = null;
    try {
      if (e && stageRef.current?.hasPointerCapture(e.pointerId)) {
        stageRef.current.releasePointerCapture(e.pointerId);
      }
    } catch {}

    if (d.active) {
      setDragging(false);
      st.suppressClick = true;
      window.setTimeout(() => {
        st.suppressClick = false;
      }, 140);
      const projected = d.targetPos + clamp(d.vx * 0.16, -1.2, 1.2);
      st.targetPos = Math.round(projected);
      st.velocity = 0;
      st.holdUntil = performance.now() + 4200;
      wakeRef.current();
    }
  };

  const handleStageKeyDown = e => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepBy(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepBy(-1);
    }
  };

  return (
    <div
      ref={stageRef}
      className={`sil-orbit ${dragging ? 'is-dragging' : ''}`}
      role="region"
      aria-roledescription="carrusel de siluetas"
      aria-label="Carrusel orbital de los 6 looks completos Forma. Arrastrá horizontalmente o usá las flechas para cambiar de look; tocá cualquier prenda en la silueta central."
      tabIndex={0}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onPointerEnter={e => {
        if (e.pointerType !== 'mouse') return;
        stateRef.current.hover = true;
      }}
      onPointerLeave={e => {
        if (e.pointerType !== 'mouse') return;
        stateRef.current.hover = false;
        wakeRef.current();
      }}
      onFocus={() => {
        stateRef.current.focused = true;
      }}
      onBlur={e => {
        if (!stageRef.current?.contains(e.relatedTarget)) {
          stateRef.current.focused = false;
          wakeRef.current();
        }
      }}
      onKeyDown={handleStageKeyDown}
    >
      {/* Subtle studio floor horizon behind the silhouettes */}
      <div className="sil-orbit__floor" aria-hidden="true" />

      {/* Visible Previous / Next navigation arrows (>= 44px touch targets) */}
      <button
        type="button"
        className="sil-orbit__arrow sil-orbit__arrow--prev"
        onClick={e => {
          e.stopPropagation();
          onInteract?.();
          stepBy(-1);
        }}
        aria-label="Ver look anterior"
      >
        ←
      </button>
      <button
        type="button"
        className="sil-orbit__arrow sil-orbit__arrow--next"
        onClick={e => {
          e.stopPropagation();
          onInteract?.();
          stepBy(1);
        }}
        aria-label="Ver siguiente look"
      >
        →
      </button>

      {/* First-visit subtle hint (disappears cleanly after first interaction) */}
      {showIntroGuide && (
        <div className="sil-orbit__guide-pill" role="status">
          Tocá una prenda para descubrirla
        </div>
      )}

      {/* 6 Full-Body Transparent Silhouettes (Billboarded, ZERO cards/frames/tiles) */}
      <div className="sil-orbit__ring">
        {items.map((item, idx) => {
          const isFront = idx === active;
          const highlightedId = isFront ? activeGarmentId : null;
          const activeGarment = highlightedId
            ? item.garments.find(g => g.id === highlightedId) || null
            : null;
          const maskId = `sil-mask-${item.code}`;
          const clipId = `sil-clip-${item.code}`;
          // Align feet vertically onto exact same studio baseline
          const footOffsetPct = ((1 - (item.footY ?? 1)) * 100).toFixed(2);

          return (
            <div
              key={item.code}
              ref={el => {
                itemRefs.current[idx] = el;
              }}
              className={`sil-figure ${isFront ? 'is-front' : 'is-side'}`}
              data-look-index={idx}
              onClick={e => {
                if (stateRef.current.suppressClick) return;
                if (!isFront) {
                  e.stopPropagation();
                  onInteract?.();
                  focusIndex(idx);
                }
              }}
            >
              {/* Discreet studio oval contact shadow right beneath each silhouette's shoes */}
              <div className="sil-figure__shadow" aria-hidden="true" />

              {/* Intact transparent full-body PNG container */}
              <div
                ref={isFront ? activeImgBoxRef : undefined}
                className="sil-figure__canvas"
                style={{ transform: `translateY(${footOffsetPct}%)` }}
              >
                <img
                  ref={isFront ? activeImgRef : undefined}
                  className="sil-figure__img"
                  src={item.src}
                  alt={item.alt}
                  draggable={false}
                  decoding="async"
                  onLoad={isFront ? measureActiveContain : undefined}
                />

                {/* Non-front silhouettes carry a clean accessible button to bring them to front */}
                {!isFront && (
                  <button
                    type="button"
                    className="sil-figure__bring-front"
                    aria-label={`Traer al frente Look ${item.code}: ${item.title}`}
                    onClick={e => {
                      e.stopPropagation();
                      if (stateRef.current.suppressClick) return;
                      onInteract?.();
                      focusIndex(idx);
                    }}
                  />
                )}

                {/* Active front silhouette: exact object-fit:contain overlay with clickable garment silhouettes */}
                {isFront && containRect && (
                  <div
                    className="sil-overlay"
                    style={{
                      left: `${containRect.left}px`,
                      top: `${containRect.top}px`,
                      width: `${containRect.width}px`,
                      height: `${containRect.height}px`
                    }}
                  >
                    <svg
                      className="sil-overlay__svg"
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <defs>
                        {activeGarment && (
                          <>
                            <mask id={maskId}>
                              <rect x="0" y="0" width="100" height="100" fill="white" />
                              {activeGarment.shapes.map((pts, sIdx) => (
                                <polygon key={sIdx} points={pts} fill="black" />
                              ))}
                            </mask>
                            <clipPath id={clipId}>
                              {activeGarment.shapes.map((pts, sIdx) => (
                                <polygon key={sIdx} points={pts} />
                              ))}
                            </clipPath>
                          </>
                        )}
                      </defs>

                      {/* Spotlight only the selected/hovered garment on the transparent silhouette */}
                      {activeGarment && (
                        <image
                          className="sil-overlay__lit"
                          href={item.src}
                          x="0"
                          y="0"
                          width="100"
                          height="100"
                          preserveAspectRatio="none"
                          clipPath={`url(#${clipId})`}
                        />
                      )}

                      {activeGarment &&
                        activeGarment.shapes.map((pts, sIdx) => (
                          <polygon
                            key={`c-${activeGarment.id}-${sIdx}`}
                            className={`sil-overlay__contour ${selectedGarmentId === activeGarment.id ? 'is-locked' : ''}`}
                            points={pts}
                          />
                        ))}

                      {/* Full-garment clickable polygon hit areas */}
                      {item.garments.map(g =>
                        g.shapes.map((pts, sIdx) => (
                          <polygon
                            key={`hit-${g.id}-${sIdx}`}
                            data-garment-hit={g.id}
                            className="sil-overlay__hit"
                            points={pts}
                            onPointerEnter={() => onGarmentHover?.(g.id)}
                            onPointerLeave={() => onGarmentHover?.(null)}
                            onClick={e => {
                              e.stopPropagation();
                              if (stateRef.current.suppressClick) return;
                              onInteract?.();
                              onGarmentClick?.(g.id, e.currentTarget);
                            }}
                          >
                            <title>{g.name}</title>
                          </polygon>
                        ))
                      )}
                    </svg>

                    {/* Accessible >=44px touch-target garment pins (2 soft 1.2s intro pulses only) */}
                    {item.garments.map((g, gIdx) => {
                      const isSel = selectedGarmentId === g.id;
                      const isHot = activeGarmentId === g.id;
                      return (
                        <button
                          key={g.id}
                          type="button"
                          className={`sil-pin ${isHot ? 'is-active' : ''} ${isSel ? 'is-selected' : ''} ${showIntroGuide ? 'has-intro-pulse' : ''}`}
                          style={{ left: `${g.x}%`, top: `${g.y}%` }}
                          onPointerEnter={() => onGarmentHover?.(g.id)}
                          onPointerLeave={() => onGarmentHover?.(null)}
                          onFocus={() => onGarmentHover?.(g.id)}
                          onBlur={() => onGarmentHover?.(null)}
                          onClick={e => {
                            e.stopPropagation();
                            if (stateRef.current.suppressClick) return;
                            onInteract?.();
                            onGarmentClick?.(g.id, e.currentTarget);
                          }}
                          aria-label={`Ver información de ${g.name}`}
                          aria-pressed={isSel}
                        >
                          <span className="sil-pin__ring" aria-hidden="true" />
                          <span className="sil-pin__dot" aria-hidden="true">
                            {gIdx + 1}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="sil-orbit__live" aria-live="polite" aria-atomic="true">
        {`Look ${items[active]?.code}: ${items[active]?.title}`}
      </div>
    </div>
  );
});

export default CircularCarousel3D;
