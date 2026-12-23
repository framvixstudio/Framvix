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

test('public-site dashboard prioritizes website enquiries and content actions', () => {
  const dashboard = read('../src/pages/admin/AdminDashboardPage.tsx');
  const welcome = dashboard.indexOf('fvx-dashboard-hero');
  const quickActions = dashboard.indexOf('Quick actions');
  const metrics = dashboard.indexOf('Website pulse');
  assert.ok(welcome >= 0 && quickActions > welcome && metrics > quickActions);
  for (const action of ['View enquiries', 'Edit homepage', 'Update portfolio', 'Manage reviews']) {
    assert.ok(dashboard.includes(action), `missing dashboard action: ${action}`);
  }
  assert.match(dashboard, /from\('inquiries'\)/);
  assert.doesNotMatch(dashboard, /from\('bookings'\)|from\('clients'\)|from\('albums'\)|from\('media_assets'\)/);
});

test('admin navigation is limited to daily website work and governance', () => {
  const layout = read('../src/components/admin/AdminLayout.tsx');
  assert.match(layout, /const dailyNav = \[/);
  assert.match(layout, /const websiteNav = \[/);
  assert.match(layout, /const trustNav = \[/);
  assert.match(layout, /role === 'ADMIN'/);
  for (const path of ['/admin/clients', '/admin/projects', '/admin/galleries', '/admin/media', '/admin/deliveries', '/admin/calendar', '/admin/bookings', '/admin/consents']) {
    assert.ok(!layout.includes(path), `unexpected private workspace path ${path}`);
  }
});

test('enquiry inbox keeps operational details on the public website side only', () => {
  const inbox = read('../src/pages/admin/AdminInquiriesPage.tsx');
  assert.match(inbox, /from\('inquiries'\)/);
  assert.match(inbox, /mailto:/);
  assert.match(inbox, /wa\.me/);
  assert.match(inbox, /ARCHIVED/);
  assert.doesNotMatch(inbox, /from\('clients'\)|from\('projects'\)|from\('albums'\)|from\('media_assets'\)/);
});
