#!/usr/bin/env node
/**
 * Builds a single self-contained HTML file (RMTLakeDB-Data-Catalog.html)
 * by embedding data.js (and optional harvest.json if present) into index.html.
 *
 * Usage:
 *   node scripts/build_html.js
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const dataJs = fs.readFileSync(path.join(root, 'data.js'), 'utf8').replace(/<\/script/gi, '<\\/script');

const marker = '<script src="data.js"></script>';
if (!html.includes(marker)) {
  throw new Error('Could not find <script src="data.js"></script> in index.html');
}

const single = html.replace(marker, () => '<script id="catalog-data">\n' + dataJs + '\n</script>');
const outPath = path.join(root, 'RMTLakeDB-Data-Catalog.html');
fs.writeFileSync(outPath, single, 'utf8');

// Verify all script tags parse cleanly
const scripts = [...single.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)];
scripts.forEach((m, i) => new vm.Script(m[1], { filename: `standalone_${i}.js` }));

const ctx = { window: {} };
vm.runInNewContext(scripts[1][1], ctx);
const C = ctx.window.CATALOG;

console.log(
  `Built ${outPath} (${Buffer.byteLength(single, 'utf8').toLocaleString()} bytes) | ` +
  `${C.tables.length} tables | ${C.companies.length} companies | ${scripts.length} scripts verified`
);
