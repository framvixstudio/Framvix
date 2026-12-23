import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('public-site admin content has clearance above its fixed bottom navigation', () => {
  const styles = read('../src/index.css');
  const layout = read('../src/components/admin/AdminLayout.tsx');
  assert.match(layout, /fvx-admin-bottom-nav/);
  assert.match(layout, /fixed[^\n]*fvx-admin-bottom-nav|fvx-admin-bottom-nav[^\n]*fixed/);
  assert.match(styles, /\.fvx-admin-main\s*\{[\s\S]*?padding-bottom:\s*calc\(10\.5rem \+ max\(env\(safe-area-inset-bottom\), \.5rem\)\) !important/);
  assert.match(styles, /scroll-padding-bottom:\s*calc\(10\.5rem \+ max\(env\(safe-area-inset-bottom\), \.5rem\)\)/);
});

test('legacy client paths leave the public website and open Lens instead', () => {
  const app = read('../src/App.tsx');
  assert.doesNotMatch(app, /Portal(Layout|Login|Dashboard|Gallery|Downloads|Settings)/);
  assert.match(app, /path="\/portal\/\*"/);
  assert.match(app, /window\.location\.replace\('https:\/\/lens\.framvix\.in\/client'\)/);
});
