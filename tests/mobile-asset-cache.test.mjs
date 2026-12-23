import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('service worker retires the previous public shell cache', () => {
  const worker = read('../public/sw.js');
  assert.match(worker, /CACHE_VERSION = 'framvix-public-v2'/);
  assert.match(worker, /\.filter\(\(key\) => key !== CACHE_VERSION\)/);
  assert.match(worker, /caches\.delete\(staleKey\)/);
});

test('Vite CSS and JavaScript bundles are revalidated instead of served cache-first', () => {
  const worker = read('../public/sw.js');
  const assetStart = worker.indexOf("url.pathname.startsWith('/assets/')");
  const navigationStart = worker.indexOf("if (request.mode === 'navigate')", assetStart);
  assert.ok(assetStart >= 0);
  assert.ok(navigationStart > assetStart);
  const assetHandler = worker.slice(assetStart, navigationStart);
  assert.match(assetHandler, /fetch\(request, \{ cache: 'no-store' \}\)/);
  assert.doesNotMatch(assetHandler, /return cached \|\| networkFetch/);
});

test('HTML and service-worker files must revalidate while hashed bundles may be immutable', () => {
  const headers = read('../public/_headers');
  assert.match(headers, /^\/\s*\n\s+Cache-Control: no-cache, no-store, must-revalidate/m);
  assert.match(headers, /\/index\.html\s*\n\s+Cache-Control: no-cache, no-store, must-revalidate/);
  assert.match(headers, /\/sw\.js\s*\n\s+Cache-Control: no-cache, no-store, must-revalidate/);
  assert.match(headers, /\/assets\/\*\s*\n\s+Cache-Control: public, max-age=31536000, immutable/);
});

test('PWA manager requests service-worker updates without consulting the browser script cache', () => {
  const manager = read('../src/components/PwaManager.tsx');
  assert.match(manager, /\.register\('\/sw\.js', \{ scope: '\/', updateViaCache: 'none' \}\)/);
});
