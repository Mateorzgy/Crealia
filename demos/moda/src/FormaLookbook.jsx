import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import CircularCarousel3D from './CircularCarousel3D.jsx';
import { LOOKS, PRODUCT_BY_ID, formatMoney } from './catalog-data.js';

const SEAL_SRC = '../assets/forma-campana-2026-11-30/08-sello-descuento.png';
const SPARKLE_SRC = '../assets/forma-campana-2026-11-30/10-simbolo-destello.png';

function OutfitInspectorModal({
  lookIndex,
  originRect,
  getReturnRect,
  onChangeLook,
  onClose,
  onJumpToCatalog
}) {
  const look = LOOKS[lookIndex];
  const backdropRef = useRef(null);
  const frameRef = useRef(null);
  const sideRef = useRef(null);
  const topBarRef = useRef(null);
  const cartelRef = useRef(null);
  const closingRef = useRef(false);

  const [hoveredId, setHoveredId] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedSizes, setSelectedSizes] = useState({});
  const [selectedColors, setSelectedColors] = useState({});
  const [justAddedId, setJustAddedId] = useState(null);

  const activeGarmentId = selectedId || hoveredId;
  const activeGarment = look.garments.find(g => g.id === activeGarmentId) || null;
  const selectedGarment = look.garments.find(g => g.id === selectedId) || null;
  const selectedProduct = selectedId ? PRODUCT_BY_ID[selectedId] : null;

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gsap = typeof window !== 'undefined' ? window.gsap : null;

  // Reset garment state when switching looks inside the modal
  useEffect(() => {
    setHoveredId(null);
    setSelectedId(null);
    setJustAddedId(null);
  }, [lookIndex]);

  // Lock body scroll & handle keyboard navigation
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = e => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (selectedId) setSelectedId(null);
        else handleClose();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onChangeLook((lookIndex + 1) % LOOKS.length);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onChangeLook((lookIndex - 1 + LOOKS.length) % LOOKS.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [lookIndex, selectedId]);

  // Entrance Pop-Out Flight Animation from the 3D Carousel card to screen!
  useLayoutEffect(() => {
    if (reducedMotion || !gsap || !backdropRef.current || !frameRef.current) return;

    const backdrop = backdropRef.current;
    const frame = frameRef.current;
    const side = sideRef.current;
    const topBar = topBarRef.current;

    gsap.killTweensOf([backdrop, frame, side, topBar]);
    gsap.set(frame, { clearProps: 'transform,opacity' });

    const targetRect = frame.getBoundingClientRect();
    let fromVars = { scale: 0.72, y: 40, opacity: 0, rotateY: -12 };

    if (originRect && originRect.width > 30 && targetRect.width > 30) {
      const startCx = originRect.left + originRect.width / 2;
      const startCy = originRect.top + originRect.height / 2;
      const endCx = targetRect.left + targetRect.width / 2;
      const endCy = targetRect.top + targetRect.height / 2;
      const dx = startCx - endCx;
      const dy = startCy - endCy;
      const scale = Math.max(0.28, Math.min(0.95, originRect.height / targetRect.height));
      fromVars = {
        x: dx,
        y: dy,
        scale,
        rotateY: dx < 0 ? 18 : -18,
        opacity: 0.72
      };
    }

    gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.36, ease: 'power2.out' });

    gsap.fromTo(
      frame,
      fromVars,
      {
        x: 0,
        y: 0,
        scale: 1,
        rotateY: 0,
        opacity: 1,
        duration: 0.72,
        ease: 'expo.out',
        clearProps: 'transform'
      }
    );

    if (topBar) {
      gsap.fromTo(
        topBar,
        { opacity: 0, y: -12 },
        { opacity: 1, y: 0, duration: 0.42, delay: 0.14, ease: 'power3.out' }
      );
    }

    if (side) {
      gsap.fromTo(
        side,
        { opacity: 0, y: 22 },
        { opacity: 1, y: 0, duration: 0.52, delay: 0.18, ease: 'power3.out' }
      );
    }
  }, []); // Run flight entrance on mount

  // Subtle crossfade when switching looks via arrows inside modal
  const prevLookRef = useRef(lookIndex);
  useLayoutEffect(() => {
    if (prevLookRef.current === lookIndex) return;
    prevLookRef.current = lookIndex;
    if (reducedMotion || !gsap || !frameRef.current) return;
    gsap.fromTo(
      frameRef.current,
      { opacity: 0.45, scale: 0.96 },
      { opacity: 1, scale: 1, duration: 0.44, ease: 'power3.out' }
    );
  }, [lookIndex, reducedMotion, gsap]);

  // Kinetic Garment Info Cartel ("Cartel de Prenda") reveal animation
  useLayoutEffect(() => {
    if (!selectedId || !cartelRef.current || reducedMotion || !gsap) return;
    const el = cartelRef.current;
    const parts = el.querySelectorAll('[data-cartel-stagger]');
    gsap.killTweensOf([el, ...parts]);
    gsap.fromTo(
      el,
      {
        opacity: 0,
        y: 20,
        clipPath: 'inset(0% 0% 100% 0%)'
      },
      {
        opacity: 1,
        y: 0,
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 0.54,
        ease: 'expo.out',
        clearProps: 'clipPath'
      }
    );
    if (parts.length) {
      gsap.fromTo(
        parts,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.38,
          stagger: 0.04,
          delay: 0.12,
          ease: 'power3.out'
        }
      );
    }
  }, [selectedId, reducedMotion, gsap]);

  const handleClose = useCallback(
    (afterClose) => {
      if (closingRef.current) return;
      closingRef.current = true;

      const finish = () => {
        onClose();
        afterClose?.();
      };

      if (reducedMotion || !gsap || !backdropRef.current || !frameRef.current) {
        finish();
        return;
      }

      const backdrop = backdropRef.current;
      const frame = frameRef.current;
      const retRect = getReturnRect?.(lookIndex);
      const curRect = frame.getBoundingClientRect();

      let toVars = { opacity: 0, scale: 0.85, y: 24, duration: 0.34, ease: 'power3.in' };
      if (!afterClose && retRect && retRect.width > 30 && curRect.width > 30) {
        const dx = retRect.left + retRect.width / 2 - (curRect.left + curRect.width / 2);
        const dy = retRect.top + retRect.height / 2 - (curRect.top + curRect.height / 2);
        const scale = Math.max(0.28, Math.min(0.95, retRect.height / curRect.height));
        toVars = {
          x: dx,
          y: dy,
          scale,
          rotateY: dx < 0 ? 12 : -12,
          opacity: 0.35,
          duration: 0.42,
          ease: 'power3.inOut'
        };
      }

      if (sideRef.current) {
        gsap.to(sideRef.current, { opacity: 0, y: 12, duration: 0.2, ease: 'power2.in' });
      }
      if (topBarRef.current) {
        gsap.to(topBarRef.current, { opacity: 0, duration: 0.2 });
      }
      gsap.to(backdrop, { opacity: 0, duration: 0.34, delay: 0.08, ease: 'power2.in' });
      gsap.to(frame, { ...toVars, onComplete: finish });
    },
    [getReturnRect, lookIndex, onClose, reducedMotion, gsap]
  );

  const getProductSize = p => selectedSizes[p.id] || p.defaultSize;
  const getProductColorObj = p => {
    if (!p.colors) return null;
    const key = selectedColors[p.id] || p.colors[0].key;
    return p.colors.find(c => c.key === key) || p.colors[0];
  };

  const handleDirectAdd = p => {
    const size = getProductSize(p);
    const colorObj = getProductColorObj(p);
    window.dispatchEvent(
      new CustomEvent('forma:add-to-cart', {
        detail: {
          id: p.id,
          size,
          color: colorObj ? colorObj.label : '',
          image: colorObj ? colorObj.image : p.image
        }
      })
    );
    setJustAddedId(p.id);
    window.setTimeout(() => setJustAddedId(cur => (cur === p.id ? null : cur)), 2000);
  };

  const handleGoToProduct = p => {
    const size = getProductSize(p);
    const colorObj = getProductColorObj(p);
    handleClose(() => {
      onJumpToCatalog({
        id: p.id,
        size,
        colorKey: colorObj ? colorObj.key : null
      });
    });
  };

  const maskId = `outfit-cutout-${look.code}`;
  const clipId = `outfit-lit-${look.code}`;

  return createPortal(
    <div
      ref={backdropRef}
      className="outfit-modal"
      role="dialog"
      aria-modal="true"
      aria-label={`Inspector editorial de look ${look.code}: ${look.title}`}
      onClick={e => {
        if (e.target === backdropRef.current) handleClose();
      }}
    >
      <div className="outfit-modal__shell">
        <header ref={topBarRef} className="outfit-modal__topbar">
          <div className="outfit-modal__folio">
            <span className="outfit-modal__code">
              LOOK {look.code} / {String(LOOKS.length).padStart(2, '0')}
            </span>
            <span className="outfit-modal__sep" aria-hidden="true">—</span>
            <span className="outfit-modal__edition">{look.edition}</span>
          </div>
          <div className="outfit-modal__nav">
            <button
              type="button"
              className="outfit-modal__step"
              onClick={() => onChangeLook((lookIndex - 1 + LOOKS.length) % LOOKS.length)}
              aria-label="Look anterior"
            >
              <span aria-hidden="true">←</span><span className="outfit-modal__step-text"> Anterior</span>
            </button>
            <button
              type="button"
              className="outfit-modal__step"
              onClick={() => onChangeLook((lookIndex + 1) % LOOKS.length)}
              aria-label="Siguiente look"
            >
              <span className="outfit-modal__step-text">Siguiente </span><span aria-hidden="true">→</span>
            </button>
            <button
              type="button"
              className="outfit-modal__close"
              onClick={() => handleClose()}
              aria-label="Volver al carrusel 3D"
            >
              Cerrar <span aria-hidden="true">✕</span>
            </button>
          </div>
        </header>

        <div className="outfit-modal__body">
          {/* Left: Popped-out Outfit Portrait with Precision SVG Garment Spotlight */}
          <div className="outfit-modal__stage">
            <div className="outfit-stage__hint">
              {selectedGarment
                ? `Prenda destacada: ${selectedGarment.name}`
                : 'Pasá o tocá una prenda sobre el look para destacarla'}
            </div>
            <div
              ref={frameRef}
              className={`outfit-stage__photo-frame ${activeGarment ? 'has-spotlight' : ''}`}
              style={{ aspectRatio: String(look.ratio) }}
              onClick={e => {
                if (!e.target.closest('[data-garment-hit], .outfit-hotspot, .outfit-pin-pill')) {
                  setSelectedId(null);
                }
              }}
            >
              <img
                className="outfit-stage__img"
                src={look.src}
                alt={look.alt}
                draggable={false}
              />

              {/* SVG Silhouette Inverse-Mask Spotlight + Couture Glow Contour */}
              <svg
                className="outfit-stage__svg"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <defs>
                  {activeGarment && (
                    <>
                      <mask id={maskId}>
                        <rect x="0" y="0" width="100" height="100" fill="white" />
                        {activeGarment.shapes.map((pts, i) => (
                          <polygon key={i} points={pts} fill="black" />
                        ))}
                      </mask>
                      <clipPath id={clipId}>
                        {activeGarment.shapes.map((pts, i) => (
                          <polygon key={i} points={pts} />
                        ))}
                      </clipPath>
                    </>
                  )}
                </defs>

                {/* Dim everything EXCEPT the highlighted garment */}
                {activeGarment && (
                  <rect
                    className="outfit-stage__veil"
                    x="0"
                    y="0"
                    width="100"
                    height="100"
                    mask={`url(#${maskId})`}
                  />
                )}

                {/* Luminous elevated render of ONLY the highlighted garment */}
                {activeGarment && (
                  <image
                    className="outfit-stage__lit"
                    href={look.src}
                    x="0"
                    y="0"
                    width="100"
                    height="100"
                    preserveAspectRatio="none"
                    clipPath={`url(#${clipId})`}
                  />
                )}

                {/* Whisper-thin luminous couture contour around highlighted garment */}
                {activeGarment &&
                  activeGarment.shapes.map((pts, i) => (
                    <polygon
                      key={`contour-${activeGarment.id}-${i}`}
                      className={`outfit-stage__contour ${selectedId === activeGarment.id ? 'is-locked' : ''}`}
                      points={pts}
                    />
                  ))}

                {/* Interactive hit zones for every garment in this look */}
                {look.garments.map(g =>
                  g.shapes.map((pts, i) => (
                    <polygon
                      key={`hit-${g.id}-${i}`}
                      data-garment-hit={g.id}
                      className="outfit-stage__hit"
                      points={pts}
                      onPointerEnter={() => setHoveredId(g.id)}
                      onPointerLeave={() => setHoveredId(cur => (cur === g.id ? null : cur))}
                      onClick={e => {
                        e.stopPropagation();
                        setSelectedId(g.id);
                      }}
                    >
                      <title>{g.name}</title>
                    </polygon>
                  ))
                )}
              </svg>

              {/* Editorial Numbered Hotspot Beacons */}
              {look.garments.map((g, idx) => {
                const prod = PRODUCT_BY_ID[g.id];
                const isSelected = selectedId === g.id;
                const isActive = activeGarmentId === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    className={`outfit-hotspot ${isActive ? 'is-active' : ''} ${isSelected ? 'is-selected' : ''}`}
                    style={{ left: `${g.x}%`, top: `${g.y}%` }}
                    onPointerEnter={() => setHoveredId(g.id)}
                    onPointerLeave={() => setHoveredId(cur => (cur === g.id ? null : cur))}
                    onClick={e => {
                      e.stopPropagation();
                      setSelectedId(g.id);
                    }}
                    aria-label={`Destacar y ver ficha de ${g.name}`}
                    aria-pressed={isSelected}
                  >
                    <span className="outfit-hotspot__pulse" aria-hidden="true" />
                    <span className="outfit-hotspot__dot">{idx + 1}</span>
                    <span className={`outfit-pin-pill ${g.x > 55 ? 'is-left' : 'is-right'}`}>
                      <strong>{prod.name}</strong>
                      <em>{formatMoney(prod.price)}</em>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Editorial Look Guide + Animated Garment Info Cartel */}
          <aside ref={sideRef} className="outfit-modal__sidebar">
            <div className="outfit-sidebar__head">
              <div className="outfit-sidebar__eyebrow">
                <img src={SPARKLE_SRC} alt="" className="forma-sparkle" aria-hidden="true" />
                <span>{look.edition}</span>
              </div>
              <h2 className="outfit-sidebar__title">{look.title}</h2>
              <p className="outfit-sidebar__subtitle">{look.subtitle}</p>
            </div>

            <div className="outfit-sidebar__pieces" role="group" aria-label="Prendas de este look">
              <span className="outfit-sidebar__label">PRENDAS DEL LOOK — ELEGÍ PARA VER INFO</span>
              {look.garments.map((g, idx) => {
                const prod = PRODUCT_BY_ID[g.id];
                const isSelected = selectedId === g.id;
                const isHovered = hoveredId === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    className={`outfit-piece-row ${isSelected ? 'is-selected' : ''} ${isHovered ? 'is-hovered' : ''}`}
                    onPointerEnter={() => setHoveredId(g.id)}
                    onPointerLeave={() => setHoveredId(cur => (cur === g.id ? null : cur))}
                    onClick={() => setSelectedId(g.id)}
                    aria-pressed={isSelected}
                  >
                    <span className="outfit-piece-row__num">0{idx + 1}</span>
                    <span className="outfit-piece-row__thumb">
                      <img src={prod.image} alt="" />
                    </span>
                    <span className="outfit-piece-row__meta">
                      <strong>{prod.name}</strong>
                      <small>{prod.categoryLabel}</small>
                    </span>
                    <span className="outfit-piece-row__price">
                      {prod.oldPrice && <del>{formatMoney(prod.oldPrice)}</del>}
                      <b>{formatMoney(prod.price)}</b>
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Kinetic Animated Garment Info Cartel ("Cartel de Prenda") */}
            {selectedProduct ? (
              <div
                key={selectedProduct.id}
                ref={cartelRef}
                className="garment-cartel"
                role="region"
                aria-live="polite"
                aria-label={`Información de ${selectedProduct.name}`}
              >
                <div className="garment-cartel__top" data-cartel-stagger>
                  <div className="garment-cartel__media">
                    <img
                      src={getProductColorObj(selectedProduct)?.image || selectedProduct.image}
                      alt={selectedProduct.name}
                    />
                    {selectedProduct.sale && (
                      <img
                        src={SEAL_SRC}
                        alt="30% OFF"
                        className="garment-cartel__seal"
                      />
                    )}
                  </div>
                  <div className="garment-cartel__info">
                    <span className="garment-cartel__eyebrow">
                      FICHA ATELIER · N° {selectedProduct.number}
                    </span>
                    <h3>{selectedProduct.name}</h3>
                    <div className="garment-cartel__pricing">
                      {selectedProduct.oldPrice && (
                        <del>{formatMoney(selectedProduct.oldPrice)}</del>
                      )}
                      <strong className={selectedProduct.sale ? 'is-sale' : ''}>
                        {formatMoney(selectedProduct.price)}
                      </strong>
                      {selectedProduct.sale && <span className="garment-cartel__tag">−30%</span>}
                    </div>
                    <p>{selectedProduct.description}</p>
                    <ul className="garment-cartel__specs">
                      <li>{selectedProduct.composition}</li>
                      <li>{selectedProduct.fit}</li>
                    </ul>
                  </div>
                </div>

                {/* Color swatches if available */}
                {selectedProduct.colors && (
                  <div className="garment-cartel__picker" data-cartel-stagger>
                    <span>
                      Color: <strong>{getProductColorObj(selectedProduct).label}</strong>
                    </span>
                    <div className="forma-swatches">
                      {selectedProduct.colors.map(c => {
                        const active = getProductColorObj(selectedProduct).key === c.key;
                        return (
                          <button
                            key={c.key}
                            type="button"
                            className={`forma-swatch ${active ? 'is-active' : ''}`}
                            style={{ '--swatch': c.hex }}
                            onClick={() =>
                              setSelectedColors(prev => ({ ...prev, [selectedProduct.id]: c.key }))
                            }
                            aria-label={`Elegir color ${c.label}`}
                            aria-pressed={active}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Editorial inline size ribbon */}
                <div className="garment-cartel__picker" data-cartel-stagger>
                  <span>
                    Talle: <strong>{getProductSize(selectedProduct)}</strong>
                  </span>
                  <div className="forma-size-ribbon">
                    {selectedProduct.sizes.map(sz => {
                      const active = getProductSize(selectedProduct) === sz;
                      return (
                        <button
                          key={sz}
                          type="button"
                          className={active ? 'is-active' : ''}
                          onClick={() =>
                            setSelectedSizes(prev => ({ ...prev, [selectedProduct.id]: sz }))
                          }
                          aria-pressed={active}
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="garment-cartel__actions" data-cartel-stagger>
                  <button
                    type="button"
                    className="forma-btn forma-btn--primary"
                    onClick={() => handleGoToProduct(selectedProduct)}
                  >
                    Ir a la prenda en el catálogo <span aria-hidden="true">↓</span>
                  </button>
                  <button
                    type="button"
                    className={`forma-btn forma-btn--outline ${justAddedId === selectedProduct.id ? 'is-added' : ''}`}
                    onClick={() => handleDirectAdd(selectedProduct)}
                  >
                    {justAddedId === selectedProduct.id
                      ? 'Agregada a tu bolsa ✓'
                      : 'Agregar a la bolsa +'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="garment-cartel-empty">
                <p>
                  Tocá cualquier prenda sobre la fotografía o elegila arriba para destacar su silueta y desplegar su cartel de información.
                </p>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default function FormaLookbook() {
  const carouselRef = useRef(null);
  const [active, setActive] = useState(0);
  const [vw, setVw] = useState(typeof window !== 'undefined' ? window.innerWidth : 1280);
  const [drifting, setDrifting] = useState(true);
  const [openLook, setOpenLook] = useState(null); // { index, originRect }

  useEffect(() => {
    const onResize = () => setVw(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Listen for "Ver en el look ↗" links from catalog cards
  useEffect(() => {
    const onChooseLook = e => {
      const idx = Number(e.detail?.index ?? e.detail ?? 0);
      const safeIdx = ((idx % LOOKS.length) + LOOKS.length) % LOOKS.length;
      setActive(safeIdx);
      carouselRef.current?.focusIndex(safeIdx);
      if (e.detail?.openModal) {
        window.setTimeout(() => {
          const rect = carouselRef.current?.getCardRect(safeIdx) || null;
          setOpenLook({ index: safeIdx, originRect: rect });
        }, 260);
      }
    };
    window.addEventListener('forma:choose-look', onChooseLook);
    return () => window.removeEventListener('forma:choose-look', onChooseLook);
  }, []);

  const handleSelectLook = useCallback((index, rect) => {
    setActive(index);
    setOpenLook({ index, originRect: rect });
  }, []);

  const handleJumpToCatalog = useCallback(payload => {
    window.dispatchEvent(new CustomEvent('forma:goto-product', { detail: payload }));
  }, []);

  const currentLook = LOOKS[active] || LOOKS[0];
  const cardWidth = vw < 520 ? 226 : vw < 860 ? 265 : 310;
  const gap = vw < 520 ? 28 : vw < 860 ? 36 : 46;

  return (
    <div className="lookbook-island">
      <div className="lookbook-stage-wrap">
        <div className="lookbook-watermark" aria-hidden="true">
          LOOKBOOK
        </div>
        <div className="lookbook-carousel-box">
          <CircularCarousel3D
            ref={carouselRef}
            items={LOOKS}
            cardWidth={cardWidth}
            aspectRatio={0.68}
            gap={gap}
            curve={0.54}
            tilt={-4}
            perspective={2300}
            autoplay={drifting ? 'drift' : 'off'}
            speed={6.5}
            pausedExternally={openLook !== null}
            hiddenIndex={openLook ? openLook.index : null}
            parallax={0.42}
            stretch={0.5}
            depthFade={0.34}
            fadeColor="#f3ece4"
            onChange={setActive}
            onSelectLook={handleSelectLook}
          />
        </div>
      </div>

      {/* Editorial Lookbook Console below 3D ring */}
      <div className="lookbook-console">
        <div className="lookbook-console__meta">
          <span className="lookbook-console__folio">
            LOOK {currentLook.code} / {String(LOOKS.length).padStart(2, '0')} · {currentLook.edition}
          </span>
          <h3 className="lookbook-console__title" aria-live="polite">
            {currentLook.title}
          </h3>
          <p className="lookbook-console__desc">{currentLook.subtitle}</p>
        </div>

        <div className="lookbook-console__controls">
          <div className="lookbook-console__arrows">
            <button
              type="button"
              className="lookbook-circle-btn"
              onClick={() => carouselRef.current?.stepBy(-1)}
              aria-label="Girar hacia look anterior"
            >
              ←
            </button>
            <button
              type="button"
              className="lookbook-circle-btn"
              onClick={() => carouselRef.current?.stepBy(1)}
              aria-label="Girar hacia siguiente look"
            >
              →
            </button>
            <button
              type="button"
              className="lookbook-drift-btn"
              onClick={() => setDrifting(d => !d)}
              aria-pressed={!drifting}
            >
              {drifting ? 'Pausar giro' : 'Reanudar giro'}
            </button>
          </div>

          <button
            type="button"
            className="forma-btn forma-btn--primary"
            onClick={() => {
              const rect = carouselRef.current?.getCardRect(active) || null;
              setOpenLook({ index: active, originRect: rect });
            }}
          >
            Abrir este look en pantalla <span aria-hidden="true">↗</span>
          </button>
        </div>
      </div>

      {/* Index Strip */}
      <div className="lookbook-index-strip" role="tablist" aria-label="Elegir look del carrusel">
        {LOOKS.map((l, i) => (
          <button
            key={l.code}
            type="button"
            role="tab"
            aria-selected={active === i}
            className={`lookbook-index-tab ${active === i ? 'is-active' : ''}`}
            onClick={() => {
              setActive(i);
              carouselRef.current?.focusIndex(i);
            }}
            onDoubleClick={() => {
              const rect = carouselRef.current?.getCardRect(i) || null;
              setOpenLook({ index: i, originRect: rect });
            }}
          >
            <span>{l.code}</span>
            <em>{l.title}</em>
          </button>
        ))}
      </div>

      {openLook !== null && (
        <OutfitInspectorModal
          lookIndex={openLook.index}
          originRect={openLook.originRect}
          getReturnRect={idx => carouselRef.current?.getCardRect(idx) || null}
          onChangeLook={nextIdx => {
            setActive(nextIdx);
            carouselRef.current?.focusIndex(nextIdx);
            setOpenLook(cur => (cur ? { ...cur, index: nextIdx } : null));
          }}
          onClose={() => setOpenLook(null)}
          onJumpToCatalog={handleJumpToCatalog}
        />
      )}
    </div>
  );
}
