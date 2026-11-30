import { build } from '../../jessyhome/node_modules/esbuild/lib/main.js';
import { resolve } from 'node:path';

await build({
  entryPoints: ['demos/moda/src/forma-entry.jsx'],
  outfile: 'demos/moda/forma-app.js',
  bundle: true,
  minify: true,
  format: 'esm',
  jsx: 'automatic',
  target: ['es2020'],
  nodePaths: [resolve('jessyhome/node_modules')],
  define: { 'process.env.NODE_ENV': '"production"' }
});

console.log('Bundled demos/moda/forma-app.js successfully.');
