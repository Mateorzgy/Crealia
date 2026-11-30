import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import CircularCarousel3D from './CircularCarousel3D.jsx';
import { LOOKS, PRODUCTS, PRODUCT_BY_ID, SIZE_GUIDE, formatMoney } from './catalog-data.js';

const SEAL_SRC = '../assets/forma-campana-2026-11-30/08-sello-descuento.png';
const SPARKLE_SRC = '../assets/forma-campana-2026-11-30/10-simbolo-destello.png';

const CATEGORIES = [
  { key: 'all', label: 'Todo' },
  { key: 'noche', label: 'Edición Noche' },
  { key: 'sastreria', label: 'Sastrería' },
  { key: 'abrigos', label: 'Abrigos' },
  { key: 'calzado', label: 'Calzado' },
  { key: 'accesorios', label: 'Accesorios' },
  { key: 'sale', label: 'Selección −30%' }
];

function GarmentDetailPanel({
  product,
  selectedSize,
  selectedColorKey,
  onSelectSize,
  onSelectColor,
  onAddToBag,
  onGoToLook,
  onGoToCatalogCard,
  onClose,
  returnFocusRef
}) {
  const closeBtnRef = useRef(null);
  const [sizeError, setSizeError] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const colorObj = product.colors
    ? product.colors.find(c => c.key === selectedColorKey) || product.colors[0]
    : null;
  const activeImage = colorObj ? colorObj.image : product.image;
  const look = LOOKS[product.lookIndex];

  useEffect(() => {
    setSizeError(false);
    setAddedFeedback(false);
    setShowGuide(false);
  }, [product.id]);

  // Focus management + Escape close + scroll lock
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus({ preventScroll: true });

    const onKey = e => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
      const returnEl = returnFocusRef?.current;
      if (returnEl && document.contains(returnEl) && typeof returnEl.focus === 'function') {
        requestAnimationFrame(() => returnEl.focus({ preventScroll: true }));
      }
    };
  }, [onClose, returnFocusRef]);

  const handleAdd = () => {
    const chosenSize = product.requiresSize ? selectedSize : product.sizes[0] || 'Única';
    if (product.requiresSize && !chosenSize) {
      setSizeError(true);
      return;
    }
    setSizeError(false);
    onAddToBag({
      id: product.id,
      size: chosenSize,
      color: colorObj ? colorObj.label : '',
      image: activeImage
    });
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 2200);
  };

  return createPortal(
    <div
      className="garment-panel-backdrop"
      role="presentation"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        className="garment-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="garment-panel-title"
      >
        <header className="garment-panel__head">
          <div className="garment-panel__kicker">
            <span>FICHA N° {product.number}</span>
            <span aria-hidden="true">·</span>
            <span>{product.categoryLabel}</span>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="garment-panel__close"
            onClick={onClose}
            aria-label="Cerrar ficha de prenda"
          >
            Cerrar <span aria-hidden="true">✕</span>
          </button>
        </header>

        <div className="garment-panel__body">
          <div className="garment-panel__media">
            <img src={activeImage} alt={product.name} />
            {product.sale && (
              <img className="garment-panel__seal" src={SEAL_SRC} alt="Selección −30%" />
            )}
            {!product.existingCatalog && (
              <span className="garment-panel__demo-pill">Complemento demo</span>
            )}
          </div>

          <div className="garment-panel__content">
            <h2 id="garment-panel-title">{product.name}</h2>

            <div className="garment-panel__pricing">
              {product.oldPrice && <del>{formatMoney(product.oldPrice)}</del>}
              <strong className={product.sale ? 'is-sale' : ''}>
                {formatMoney(product.price)}
              </strong>
              {product.sale && <span className="garment-panel__sale-tag">−30%</span>}
            </div>

            <p className="garment-panel__desc">{product.description}</p>
            <p className="garment-panel__meta-note">{product.detailNote}</p>

            {/* Cross-links between Look & Catalog */}
            <div className="garment-panel__links">
              <button
                type="button"
                className="forma-link-line"
                onClick={() => onGoToLook(product.lookIndex, product.id)}
              >
                Ver en Look {look.code} «{look.title}» ↗
              </button>
              <button
                type="button"
                className="forma-link-line"
                onClick={() => onGoToCatalogCard(product.id)}
              >
                Ir a su ficha en el catálogo ↓
              </button>
            </div>

            {/* Color selector (only when real distinct color images exist) */}
            {product.colors && (
              <div className="garment-panel__section">
                <div className="garment-panel__label-row">
                  <span>
                    Color: <strong>{colorObj.label}</strong>
                  </span>
                </div>
                <div className="forma-swatches" role="group" aria-label={`Color de ${product.name}`}>
                  {product.colors.map(c => {
                    const active = colorObj.key === c.key;
                    return (
                      <button
                        key={c.key}
                        type="button"
                        className={`forma-swatch ${active ? 'is-active' : ''}`}
                        style={{ '--swatch': c.hex }}
                        onClick={() => onSelectColor(product.id, c.key)}
                        aria-label={`Color ${c.label}`}
                        aria-pressed={active}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {/* Size selector + inline size guide */}
            <div className={`garment-panel__section ${sizeError ? 'has-error' : ''}`}>
              <div className="garment-panel__label-row">
                <span>
                  {product.sizeLabel}:{' '}
                  <strong>
                    {product.requiresSize
                      ? selectedSize || 'Sin elegir'
                      : product.sizes[0]}
                  </strong>
                </span>
                {product.sizes.includes('M') && (
                  <button
                    type="button"
                    className="garment-panel__guide-toggle"
                    aria-expanded={showGuide}
                    onClick={() => setShowGuide(g => !g)}
                  >
                    {showGuide ? 'Ocultar guía' : 'Guía de talles'}
                  </button>
                )}
              </div>

              <div className="forma-size-ribbon forma-size-ribbon--panel" role="group" aria-label={`${product.sizeLabel} de ${product.name}`}>
                {product.sizes.map(sz => {
                  const active = product.requiresSize ? selectedSize === sz : true;
                  return (
                    <button
                      key={sz}
                      type="button"
                      className={active ? 'is-active' : ''}
                      onClick={() => {
                        onSelectSize(product.id, sz);
                        setSizeError(false);
                      }}
                      aria-pressed={active}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>

              {sizeError && (
                <p className="garment-panel__error" role="alert">
                  Elegí un {product.sizeLabel.toLowerCase()} antes de agregar a la bolsa.
                </p>
              )}

              {showGuide && (
                <div className="garment-panel__guide">
                  <p>Referencia ilustrativa de medidas (cm):</p>
                  <table className="size-atelier__table">
                    <thead>
                      <tr>
                        <th>Talle</th>
                        <th>Busto</th>
                        <th>Cintura</th>
                        <th>Cadera</th>
                      </tr>
                    </thead>
                    <tbody>
                      {SIZE_GUIDE.map(row => (
                        <tr key={row.size} className={selectedSize === row.size ? 'is-active' : ''}>
                          <td>{row.size}</td>
                          <td>{row.busto}</td>
                          <td>{row.cintura}</td>
                          <td>{row.cadera}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sticky primary footer action (always reachable on mobile without covering content) */}
        <footer className="garment-panel__foot">
          <button
            type="button"
            className={`forma-btn ${addedFeedback ? 'forma-btn--burgundy' : 'forma-btn--primary'} garment-panel__cta`}
            onClick={handleAdd}
          >
            {addedFeedback
              ? 'Agregada a tu bolsa ✓'
              : `Agregar a la bolsa · ${formatMoney(product.price)}`}
          </button>
          {addedFeedback && (
            <button
              type="button"
              className="forma-btn forma-btn--outline garment-panel__open-bag"
              onClick={() => {
                onClose();
                window.dispatchEvent(new CustomEvent('forma:open-bag'));
              }}
            >
              Ver bolsa
            </button>
          )}
        </footer>
      </aside>
    </div>,
    document.body
  );
}

export default function FormaLookbook() {
  const carouselRef = useRef(null);
  const returnFocusRef = useRef(null);

  const [activeLook, setActiveLook] = useState(0);
  const [drifting, setDrifting] = useState(true);
  const [hasInteracted, setHasInteracted] = useState(false);

  const [hoveredGarmentId, setHoveredGarmentId] = useState(null);
  const [panelProductId, setPanelProductId] = useState(null);

  // Persistent selections preserved across Lookbook <-> Panel <-> Catalog navigation
  const [selectedSizes, setSelectedSizes] = useState({});
  const [selectedColors, setSelectedColors] = useState({ 'look-0-a': 'negro' });
  const [cardSizeErrors, setCardSizeErrors] = useState({});
  const [cardAddedIds, setCardAddedIds] = useState({});
  const [spotlightId, setSpotlightId] = useState(null);

  // Catalog filter & search state
  const [filterKey, setFilterKey] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const catalogMount = typeof document !== 'undefined' ? document.getElementById('forma-catalog-root') : null;
  const currentLook = LOOKS[activeLook] || LOOKS[0];
  const activeGarmentId = panelProductId || hoveredGarmentId;
  const panelProduct = panelProductId ? PRODUCT_BY_ID[panelProductId] : null;

  const markInteracted = useCallback(() => {
    setHasInteracted(true);
  }, []);

  const handleOpenPanel = useCallback((productId, triggerEl) => {
    if (!PRODUCT_BY_ID[productId]) return;
    setHasInteracted(true);
    returnFocusRef.current = triggerEl || document.activeElement;
    setPanelProductId(productId);
  }, []);

  const handleClosePanel = useCallback(() => {
    setPanelProductId(null);
  }, []);

  const handleSelectSize = useCallback((productId, size) => {
    setSelectedSizes(prev => ({ ...prev, [productId]: size }));
    setCardSizeErrors(prev => ({ ...prev, [productId]: false }));
  }, []);

  const handleSelectColor = useCallback((productId, colorKey) => {
    setSelectedColors(prev => ({ ...prev, [productId]: colorKey }));
    if (productId === 'look-0-a') {
      window.dispatchEvent(new CustomEvent('forma:sync-dress-color', { detail: { colorKey } }));
    }
  }, []);

  const dispatchAddToBag = useCallback(payload => {
    window.dispatchEvent(new CustomEvent('forma:add-to-cart', { detail: payload }));
  }, []);

  const handleGoToLook = useCallback((lookIndex, garmentId) => {
    setPanelProductId(null);
    setHasInteracted(true);
    setActiveLook(lookIndex);
    carouselRef.current?.focusIndex(lookIndex);
    if (garmentId) setHoveredGarmentId(garmentId);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('lookbook')?.scrollIntoView({
      behavior: reduced ? 'instant' : 'smooth',
      block: 'start'
    });
  }, []);

  const handleGoToCatalogCard = useCallback(productId => {
    setPanelProductId(null);
    setFilterKey('all');
    setSearchQuery('');
    requestAnimationFrame(() => {
      const card = document.getElementById(productId);
      if (!card) return;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      card.scrollIntoView({
        behavior: reduced ? 'instant' : 'smooth',
        block: 'center'
      });
      card.focus({ preventScroll: true });
      history.replaceState(null, '', '#' + productId);
      setSpotlightId(productId);
      window.setTimeout(() => setSpotlightId(cur => (cur === productId ? null : cur)), 3200);
    });
  }, []);

  // Listen to external page events (hero palette switcher, discreet campaign links, size atelier)
  useEffect(() => {
    const onFilter = e => {
      const key = e.detail?.filter || 'all';
      setFilterKey(key);
      setSearchQuery('');
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      document.getElementById('coleccion')?.scrollIntoView({
        behavior: reduced ? 'instant' : 'smooth'
      });
    };
    const onColorSync = e => {
      const colorKey = e.detail?.colorKey;
      if (colorKey) setSelectedColors(prev => ({ ...prev, 'look-0-a': colorKey }));
    };
    const onJumpProd = e => {
      if (e.detail?.id) handleGoToCatalogCard(e.detail.id);
    };
    window.addEventListener('forma:filter-catalog', onFilter);
    window.addEventListener('forma:external-dress-color', onColorSync);
    window.addEventListener('forma:goto-product', onJumpProd);
    return () => {
      window.removeEventListener('forma:filter-catalog', onFilter);
      window.removeEventListener('forma:external-dress-color', onColorSync);
      window.removeEventListener('forma:goto-product', onJumpProd);
    };
  }, [handleGoToCatalogCard]);

  // Filtered + searched 20-item catalog
  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PRODUCTS.filter(p => {
      const catMatch =
        filterKey === 'all' ||
        (filterKey === 'sale' ? p.sale : p.category === filterKey);
      if (!catMatch) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.lookTitle.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    });
  }, [filterKey, searchQuery]);

  const handleCardAdd = product => {
    const colorObj = product.colors
      ? product.colors.find(c => c.key === selectedColors[product.id]) || product.colors[0]
      : null;
    const chosenSize = product.requiresSize ? selectedSizes[product.id] : product.sizes[0] || 'Única';

    if (product.requiresSize && !chosenSize) {
      setCardSizeErrors(prev => ({ ...prev, [product.id]: true }));
      return;
    }

    dispatchAddToBag({
      id: product.id,
      size: chosenSize,
      color: colorObj ? colorObj.label : '',
      image: colorObj ? colorObj.image : product.image
    });
    setCardAddedIds(prev => ({ ...prev, [product.id]: true }));
    window.setTimeout(() => {
      setCardAddedIds(prev => ({ ...prev, [product.id]: false }));
    }, 1800);
  };

  return (
    <>
      {/* ================================================================
          LOOKBOOK: ORBITAL TRANSPARENT SILHOUETTES + ALWAYS-VISIBLE PIECE LIST
          ================================================================ */}
      <div className="lookbook-layout">
        <div className="lookbook-stage-col">
          <CircularCarousel3D
            ref={carouselRef}
            items={LOOKS}
            autoplay={drifting}
            pausedExternally={panelProductId !== null}
            activeGarmentId={activeGarmentId}
            selectedGarmentId={panelProductId}
            showIntroGuide={!hasInteracted}
            onChange={idx => {
              setActiveLook(idx);
              setHoveredGarmentId(null);
            }}
            onGarmentHover={setHoveredGarmentId}
            onGarmentClick={handleOpenPanel}
            onInteract={markInteracted}
          />

          {/* Selector bar + accessible pause control */}
          <div className="lookbook-bar">
            <div className="lookbook-selector" role="tablist" aria-label="Elegir look activo">
              {LOOKS.map((l, i) => (
                <button
                  key={l.code}
                  type="button"
                  role="tab"
                  aria-selected={activeLook === i}
                  className={`lookbook-sel-btn ${activeLook === i ? 'is-active' : ''}`}
                  onClick={() => {
                    markInteracted();
                    setActiveLook(i);
                    carouselRef.current?.focusIndex(i);
                  }}
                >
                  <span>{l.code}</span>
                  <em>{l.title}</em>
                </button>
              ))}
            </div>

            <button
              type="button"
              className="lookbook-pause-btn"
              onClick={() => {
                markInteracted();
                setDrifting(d => !d);
              }}
              aria-pressed={!drifting}
            >
              {drifting ? 'Pausar movimiento' : 'Reanudar movimiento'}
            </button>
          </div>
        </div>

        {/* Always-visible Active Look Garment List (equivalent direct access!) */}
        <aside className="lookbook-list-col" aria-label={`Prendas del look ${currentLook.title}`}>
          <div className="lookbook-list__head">
            <span className="forma-eyebrow">
              <img className="forma-sparkle" src={SPARKLE_SRC} alt="" aria-hidden="true" />
              LOOK {currentLook.code} / 06 · {currentLook.edition}
            </span>
            <h3 className="lookbook-list__title">{currentLook.title}</h3>
            <p className="lookbook-list__sub">{currentLook.subtitle}</p>
            {currentLook.note && <p className="lookbook-list__note">{currentLook.note}</p>}
          </div>

          <div className="lookbook-list__label">
            PRENDAS DE ESTE LOOK ({currentLook.garments.length}) — TOCÁ PARA VER FICHA
          </div>

          <ul className="lookbook-list__items">
            {currentLook.garments.map((g, idx) => {
              const prod = PRODUCT_BY_ID[g.id];
              const isHot = activeGarmentId === g.id;
              const isSel = panelProductId === g.id;
              const chosenSz = selectedSizes[g.id];
              return (
                <li key={g.id}>
                  <button
                    type="button"
                    className={`look-garment-btn ${isHot ? 'is-hovered' : ''} ${isSel ? 'is-selected' : ''}`}
                    onPointerEnter={() => setHoveredGarmentId(g.id)}
                    onPointerLeave={() => setHoveredGarmentId(cur => (cur === g.id ? null : cur))}
                    onFocus={() => setHoveredGarmentId(g.id)}
                    onBlur={() => setHoveredGarmentId(cur => (cur === g.id ? null : cur))}
                    onClick={e => handleOpenPanel(g.id, e.currentTarget)}
                    aria-label={`Abrir ficha de ${prod.name}, ${formatMoney(prod.price)}`}
                  >
                    <span className="look-garment-btn__num">0{idx + 1}</span>
                    <span className="look-garment-btn__thumb">
                      <img src={prod.image} alt="" />
                    </span>
                    <span className="look-garment-btn__meta">
                      <strong>{prod.name}</strong>
                      <small>
                        {prod.categoryLabel}
                        {chosenSz ? ` · Talle ${chosenSz}` : ''}
                      </small>
                    </span>
                    <span className="look-garment-btn__price">
                      {prod.oldPrice && <del>{formatMoney(prod.oldPrice)}</del>}
                      <b>{formatMoney(prod.price)}</b>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <a className="forma-link-line lookbook-list__catalog-link" href="#coleccion">
            Explorar las 20 prendas del catálogo ↓
          </a>
        </aside>
      </div>

      {/* ================================================================
          PROTAGONIST 20-ITEM EDITORIAL CATALOG (rendered into #forma-catalog-root)
          ================================================================ */}
      {catalogMount &&
        createPortal(
          <div className="catalog-app">
            <div className="catalog-controls-bar">
              <div className="catalog-filters" role="group" aria-label="Filtrar prendas por categoría">
                {CATEGORIES.map(cat => (
                  <button
                    key={cat.key}
                    type="button"
                    data-filter={cat.key}
                    aria-pressed={filterKey === cat.key}
                    onClick={() => setFilterKey(cat.key)}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="catalog-search-wrap">
                <label className="sr-only" htmlFor="forma-catalog-search">
                  Buscar prenda por nombre
                </label>
                <input
                  id="forma-catalog-search"
                  type="search"
                  className="catalog-search"
                  placeholder="Buscar prenda por nombre…"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="catalog-search__clear"
                    onClick={() => setSearchQuery('')}
                    aria-label="Limpiar búsqueda"
                  >
                    ✕
                  </button>
                )}
                <span className="catalog-count" aria-live="polite">
                  {filteredProducts.length}{' '}
                  {filteredProducts.length === 1 ? 'prenda' : 'prendas'}
                </span>
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="catalog-empty">
                <p>No encontramos prendas que coincidan con «{searchQuery}».</p>
                <button
                  type="button"
                  className="forma-btn forma-btn--outline"
                  onClick={() => {
                    setFilterKey('all');
                    setSearchQuery('');
                  }}
                >
                  Ver todas las prendas
                </button>
              </div>
            ) : (
              <div className="catalog-grid">
                {filteredProducts.map(product => {
                  const colorObj = product.colors
                    ? product.colors.find(c => c.key === selectedColors[product.id]) ||
                      product.colors[0]
                    : null;
                  const cardImg = colorObj ? colorObj.image : product.image;
                  const chosenSize = selectedSizes[product.id] || '';
                  const hasErr = Boolean(cardSizeErrors[product.id]);
                  const isAdded = Boolean(cardAddedIds[product.id]);
                  const isSpot = spotlightId === product.id;
                  const look = LOOKS[product.lookIndex];

                  return (
                    <article
                      key={product.id}
                      id={product.id}
                      tabIndex={-1}
                      className={`editorial-card ${isSpot ? 'is-spotlight-arrival' : ''}`}
                    >
                      <div className="editorial-card__frame">
                        <button
                          type="button"
                          className="editorial-card__media-btn"
                          onClick={e => handleOpenPanel(product.id, e.currentTarget)}
                          aria-label={`Ver ficha completa de ${product.name}`}
                        >
                          <img
                            className="editorial-card__img"
                            src={cardImg}
                            alt={product.name}
                            loading="lazy"
                          />
                        </button>
                        <span className="editorial-card__folio">N° {product.number}</span>
                        {product.sale && (
                          <img
                            className="editorial-card__seal"
                            src={SEAL_SRC}
                            alt="Selección −30%"
                            loading="lazy"
                          />
                        )}
                        {!product.existingCatalog && (
                          <span className="editorial-card__demo-tag">Complemento demo</span>
                        )}
                        <button
                          type="button"
                          className="editorial-card__look-pill"
                          onClick={() => handleGoToLook(product.lookIndex, product.id)}
                        >
                          Ver en Look {look.code} ↗
                        </button>
                      </div>

                      <div className="editorial-card__body">
                        <div className="editorial-card__meta">
                          <span>
                            {product.categoryLabel}
                            {product.sale ? ' · −30%' : ''}
                          </span>
                          <span>Look «{product.lookTitle}»</span>
                        </div>

                        <div className="editorial-card__title-row">
                          <h3>
                            <button
                              type="button"
                              className="editorial-card__title-btn"
                              onClick={e => handleOpenPanel(product.id, e.currentTarget)}
                            >
                              {product.name}
                            </button>
                          </h3>
                          <span className="editorial-card__price">
                            {product.oldPrice && <del>{formatMoney(product.oldPrice)}</del>}
                            <strong className={product.sale ? 'is-sale' : ''}>
                              {formatMoney(product.price)}
                            </strong>
                          </span>
                        </div>

                        <p className="editorial-card__desc">{product.description}</p>

                        <div className="editorial-card__controls">
                          {product.colors && (
                            <div className="editorial-card__picker">
                              <span className="editorial-card__picker-label">
                                Color: {colorObj.label}
                              </span>
                              <div
                                className="forma-swatches"
                                role="group"
                                aria-label={`Color de ${product.name}`}
                              >
                                {product.colors.map(c => {
                                  const active = colorObj.key === c.key;
                                  return (
                                    <button
                                      key={c.key}
                                      type="button"
                                      className={`forma-swatch ${active ? 'is-active' : ''}`}
                                      style={{ '--swatch': c.hex }}
                                      onClick={() => handleSelectColor(product.id, c.key)}
                                      aria-label={`Color ${c.label}`}
                                      aria-pressed={active}
                                    />
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          <div className={`editorial-card__picker ${hasErr ? 'has-error' : ''}`}>
                            <span className="editorial-card__picker-label">
                              {product.sizeLabel}
                            </span>
                            <div
                              className="forma-size-ribbon"
                              role="group"
                              aria-label={`${product.sizeLabel} de ${product.name}`}
                            >
                              {product.sizes.map(sz => {
                                const active = product.requiresSize ? chosenSize === sz : true;
                                return (
                                  <button
                                    key={sz}
                                    type="button"
                                    className={active ? 'is-active' : ''}
                                    onClick={() => handleSelectSize(product.id, sz)}
                                    aria-pressed={active}
                                  >
                                    {sz}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {hasErr && (
                            <p className="editorial-card__error" role="alert">
                              Elegí un {product.sizeLabel.toLowerCase()} antes de agregar.
                            </p>
                          )}

                          <div className="editorial-card__btn-row">
                            <button
                              type="button"
                              className={`editorial-card__add ${isAdded ? 'is-added' : ''}`}
                              onClick={() => handleCardAdd(product)}
                            >
                              {isAdded ? 'Agregado ✓' : 'Agregar a la bolsa'}
                            </button>
                            <button
                              type="button"
                              className="editorial-card__detail-btn"
                              onClick={e => handleOpenPanel(product.id, e.currentTarget)}
                            >
                              Ver ficha
                            </button>
                          </div>

                          <button
                            type="button"
                            className="editorial-card__look-link"
                            onClick={() => handleGoToLook(product.lookIndex, product.id)}
                          >
                            Ver en Look {look.code} «{look.title}» ↗
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>,
          catalogMount
        )}

      {/* ================================================================
          SINGLE UNIFIED GARMENT DETAIL PANEL (Side panel desktop / Bottom sheet mobile)
          ================================================================ */}
      {panelProduct && (
        <GarmentDetailPanel
          product={panelProduct}
          selectedSize={selectedSizes[panelProduct.id] || ''}
          selectedColorKey={selectedColors[panelProduct.id] || 'negro'}
          onSelectSize={handleSelectSize}
          onSelectColor={handleSelectColor}
          onAddToBag={dispatchAddToBag}
          onGoToLook={handleGoToLook}
          onGoToCatalogCard={handleGoToCatalogCard}
          onClose={handleClosePanel}
          returnFocusRef={returnFocusRef}
        />
      )}
    </>
  );
}
