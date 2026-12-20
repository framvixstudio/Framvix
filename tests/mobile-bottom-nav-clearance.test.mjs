import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('admin mobile workspace scrolls above an in-flow bottom navigation bar', () => {
  const styles = read('../src/index.css');
  const layout = read('../src/components/admin/AdminLayout.tsx');

  assert.match(layout, /fvx-admin-shell/);
  assert.match(layout, /fvx-admin-workspace/);
  assert.match(layout, /fvx-admin-scroll-region/);
  assert.match(layout, /fvx-admin-bottom-nav/);

  assert.match(styles, /\.fvx-admin-shell\s*\{[\s\S]*?height:\s*100dvh[\s\S]*?overflow:\s*hidden/);
  assert.match(styles, /\.fvx-admin-workspace\s*\{[\s\S]*?min-height:\s*0 !important[\s\S]*?overflow:\s*hidden/);
  assert.match(styles, /\.fvx-admin-scroll-region\s*\{[\s\S]*?min-height:\s*0 !important[\s\S]*?overflow-y:\s*auto/);
  assert.match(styles, /\.fvx-admin-bottom-nav\s*\{[\s\S]*?position:\s*relative !important[\s\S]*?flex:\s*0 0 auto/);
});

test('client portal mobile content has safe-area-aware clearance above its fixed bottom navigation', () => {
  const styles = read('../src/index.css');
  const layout = read('../src/components/portal/PortalLayout.tsx');
  assert.match(layout, /fvx-portal-bottom-nav/);
  assert.match(styles, /@media \(max-width: 1279px\)[\s\S]*?\.fvx-portal-main\s*\{[\s\S]*?padding-bottom:\s*calc\(9rem \+ env\(safe-area-inset-bottom\)\) !important/);
  assert.match(styles, /scroll-padding-bottom:\s*calc\(9rem \+ env\(safe-area-inset-bottom\)\)/);
});
