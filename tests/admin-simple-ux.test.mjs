import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('TypeScript aliases avoid deprecated baseUrl', () => {
  const config = JSON.parse(read('../tsconfig.json'));
  assert.equal(Object.hasOwn(config.compilerOptions, 'baseUrl'), false);
  assert.equal(Object.hasOwn(config.compilerOptions, 'ignoreDeprecations'), false);
  assert.deepEqual(config.compilerOptions.paths['@/*'], ['./src/*']);
});

test('dashboard prioritizes quick actions and collapses secondary metrics', () => {
  const dashboard = read('../src/pages/admin/AdminDashboardPage.tsx');
  const welcome = dashboard.indexOf('fvx-dashboard-hero');
  const quickActions = dashboard.indexOf('Quick actions');
  const metrics = dashboard.indexOf('Studio pulse');
  assert.ok(welcome >= 0 && quickActions > welcome && metrics > quickActions);
  assert.match(dashboard, /statCards\.slice\(0, 4\)/);
  assert.match(dashboard, /More studio numbers/);
});

test('admin navigation keeps daily tasks visible and groups advanced tools', () => {
  const layout = read('../src/components/admin/AdminLayout.tsx');
  assert.match(layout, /const dailyNav = \[/);
  assert.match(layout, /const workspaceNav = \[/);
  assert.match(layout, /const websiteNav = \[/);
  assert.match(layout, /<details className="mt-5 group">/);
  assert.match(layout, /Privacy & settings/);
  assert.match(layout, /role === 'ADMIN'/);
});
