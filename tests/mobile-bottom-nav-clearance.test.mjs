import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('admin mobile content has clearance above the fixed bottom navigation', () => {
  const styles = read('../src/index.css');
  const layout = read('../src/components/admin/AdminLayout.tsx');
  const projectPage = read('../src/pages/admin/AdminProjectsPage.tsx');
  assert.match(layout, /fvx-admin-bottom-nav[\s\S]*z-\[40\][\s\S]*lg:hidden/);
  assert.match(projectPage, /fixed inset-0 z-50/);
  assert.match(styles, /\.fvx-admin-main\s*\{[\s\S]*?padding-bottom:\s*calc\(10\.5rem \+ max\(env\(safe-area-inset-bottom\), \.5rem\)\) !important/);
  assert.match(styles, /scroll-padding-bottom:\s*calc\(10\.5rem \+ max\(env\(safe-area-inset-bottom\), \.5rem\)\)/);
});

test('client portal mobile content has safe-area-aware clearance above its fixed bottom navigation', () => {
  const styles = read('../src/index.css');
  const layout = read('../src/components/portal/PortalLayout.tsx');
  assert.match(layout, /fvx-portal-bottom-nav/);
  assert.match(styles, /@media \(max-width: 1279px\)[\s\S]*?\.fvx-portal-main\s*\{[\s\S]*?padding-bottom:\s*calc\(9rem \+ env\(safe-area-inset-bottom\)\) !important/);
  assert.match(styles, /scroll-padding-bottom:\s*calc\(9rem \+ env\(safe-area-inset-bottom\)\)/);
});
