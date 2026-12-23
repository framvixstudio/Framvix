import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('admin settings exposes a protected maintenance switch and visitor message', () => {
  const settings = read('../src/pages/admin/AdminSettingsPage.tsx');
  assert.match(settings, /isAdmin && \([\s\S]*?handleMaintenanceSave/);
  assert.match(settings, /key: 'public_maintenance_mode'/);
  assert.match(settings, /is_public: true/);
  assert.match(settings, /Enable public maintenance mode/);
  assert.match(settings, /Save website mode/);
});

test('public routes read the published maintenance setting and preserve admin access', () => {
  const layout = read('../src/components/Layout.tsx');
  const app = read('../src/App.tsx');
  assert.match(layout, /\.eq\('key', 'public_maintenance_mode'\)/);
  assert.match(layout, /\.eq\('is_public', true\)/);
  assert.match(layout, /MaintenancePage message=\{maintenanceMessage\}/);
  assert.match(layout, /!isAdminHost && maintenanceEnabled && role !== 'ADMIN'/);
  assert.match(app, /<Route element=\{<Layout \/>\}>[\s\S]*?path="\/"/);
  assert.match(app, /path="\/admin\/settings"[\s\S]*?AdminSettingsPage/);
});

test('maintenance notice is no-index and uses the stored visitor message as text', () => {
  const page = read('../src/components/MaintenancePage.tsx');
  assert.match(page, /noIndex/);
  assert.match(page, /\{displayMessage\}/);
  assert.match(page, /A little refresh in progress/);
  assert.match(page, /bg-\[#fffaf4\]/);
  assert.doesNotMatch(page, /bg-\[#08090b\]|film-grain/);
});

test('maintenance mode setting is included in Realtime publication', () => {
  const migration = read('../supabase/migrations/20261223000100_public_maintenance_mode_realtime.sql');
  assert.match(migration, /supabase_realtime/);
  assert.match(migration, /ALTER PUBLICATION supabase_realtime ADD TABLE public\.site_settings/);
});

test('admin subdomain bypasses the public maintenance gate before redirecting to admin login', () => {
  const layout = read('../src/components/Layout.tsx');
  const app = read('../src/App.tsx');
  assert.match(layout, /const isAdminHost = window\\.location\\.hostname === 'admin\\.framvix\\.in'/);
  assert.match(layout, /if \\(isAdminHost\\) \\{[\\s\\S]*?setMaintenanceLoading\\(false\\)/);
  assert.match(layout, /!isAdminHost && \\(maintenanceLoading/);
  assert.match(layout, /!isAdminHost && maintenanceEnabled && role !== 'ADMIN'/);
  assert.match(app, /window\\.location\\.hostname === "admin\\.framvix\\.in" \\? <Navigate to="\\/admin\\/login" replace \/>/);
});
