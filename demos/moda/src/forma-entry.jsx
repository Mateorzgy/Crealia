import React from 'react';
import { createRoot } from 'react-dom/client';
import FormaLookbook from './FormaLookbook.jsx';
import { PRODUCTS, PRODUCT_BY_ID } from './catalog-data.js';

// Expose clean product metadata for the shared Shopping Bag script (forma-page.js)
window.__FORMA_PRODUCTS__ = PRODUCT_BY_ID;
window.__FORMA_PRODUCT_LIST__ = PRODUCTS;

const mount = document.getElementById('forma-lookbook-root');
if (mount) {
  createRoot(mount).render(<FormaLookbook />);
}
