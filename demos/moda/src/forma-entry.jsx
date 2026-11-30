import React from 'react';
import { createRoot } from 'react-dom/client';
import FormaLookbook from './FormaLookbook.jsx';

const mount = document.getElementById('forma-lookbook-root');
if (mount) {
  createRoot(mount).render(<FormaLookbook />);
}
