import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const migration = read('../supabase/migrations/20261207175732_security_hardening.sql');

test('ZIP gallery permissions are scoped to the authenticated client', () => {
  const source = read('../supabase/functions/download-album/index.ts');
  assert.match(source, /\.eq\('user_id', userData\.user\.id\)[\s\S]{0,1500}\.eq\('client_id', clientRow\.id\)/);
});

test('public story media overrides fail closed on lookup errors', () => {
  const source = read('../supabase/functions/public-wedding-stories/index.ts');
  assert.match(source, /mediaPermissionError/);
  assert.match(source, /if \(mediaPermissionError\)[\s\S]{0,180}return null;/);
});

test('clients cannot write publication permissions and records are relation checked', () => {
  assert.match(migration, /DROP POLICY IF EXISTS pub_permissions_manage_own_or_staff/);
  assert.match(migration, /pub_permissions_staff_insert[\s\S]*private\.is_admin_or_staff/);
  assert.match(migration, /enforce_publication_permission_scope/);
});

test('privacy consent rows cannot be updated by the browser or staff UI', () => {
  assert.match(migration, /DROP POLICY IF EXISTS privacy_consents_staff_update/);
});

test('failed gallery passcodes are throttled per user and album', () => {
  assert.match(migration, /PRIMARY KEY \(user_id, album_id\)/);
  assert.match(migration, /consume_gallery_passcode_attempt/);
  assert.match(read('../supabase/functions/verify-gallery-passcode/index.ts'), /consume_gallery_passcode_attempt/);
  assert.match(read('../supabase/functions/sign-media-url/index.ts'), /consume_gallery_passcode_attempt/);
});

test('client portal authorization fails closed when client record is missing', () => {
  const source = read('../src/contexts/AuthContext.tsx');
  assert.match(source, /clientRecord\?\.access_enabled === true/);
});

test('client access changes verify the client-user link and database errors', () => {
  const source = read('../supabase/functions/toggle-client-access/index.ts');
  assert.match(source, /requestedUserId !== clientRow\.user_id/);
  assert.match(source, /if \(clientUpdateError\)/);
  assert.match(source, /if \(profileUpdateError\)/);
});

test('client publication choices are append-only requests, not direct publishing permissions', () => {
  const source = read('../src/pages/portal/PortalSettingsPage.tsx');
  assert.match(source, /from\('privacy_consents'\)/);
  assert.match(source, /purpose: 'CLIENT_PUBLICATION_PREFERENCES'/);
  assert.match(source, /requires_studio_review: true/);
  assert.doesNotMatch(source, /from\('media_publication_permissions'\)/);
});

test('public booking contact and legal notice use separate settings records', () => {
  const source = read('../supabase/migrations/20261217103000_split_public_legal_settings.sql');
  assert.match(source, /legal_contact_config/);
  assert.match(source, /UPDATE public\.site_settings[\s\S]*?WHERE key = 'contact_config'/);
  assert.match(source, /'whatsappNumber'[\s\S]*?'phoneDisplay'[\s\S]*?'email'/);
  assert.match(read('../src/pages/admin/AdminSettingsPage.tsx'), /key: 'legal_contact_config'/);
});

test('delivery status UI does not claim success before the database update succeeds', () => {
  const source = read('../src/pages/admin/AdminDeliveriesPage.tsx');
  assert.match(source, /if \(error\) throw error/);
  assert.match(source, /if \(!data\) throw new Error/);
  assert.match(source, /catch \(error\)/);
});

test('mobile homepage preserves native page scrolling while the visual story autoplays', () => {
  const component = read('../src/components/InfinitePhotoDive.tsx');
  const styles = read('../src/components/InfinitePhotoDive.css');
  const globalStyles = read('../src/index.css');
  assert.match(component, /captureWheelForStory = !\([\s\S]{0,180}pointer: coarse/);
  assert.match(component, /if \(captureWheelForStory\) \{\s*stage\.addEventListener\('wheel'/);
  assert.match(component, /if \(captureWheelForStory\) \{\s*stage\.removeEventListener\('wheel'/);
  assert.match(styles, /touch-action:pan-y/);
  assert.match(component, /href="#studio-explore"/);
  assert.match(globalStyles, /The cinematic sequence is a visual hero on phones[\s\S]*?overflow-y:auto[\s\S]*?\.fvx-home-shell \{[\s\S]*?overflow:visible/);
});

test('homepage exposes clear links to the rest of the studio and client gallery', () => {
  const source = read('../src/pages/HomePage.tsx');
  for (const route of ['/work', '/stories', '/films', '/services', '/about', '/contact', '/portal/login']) {
    assert.ok(source.includes(route), `Expected homepage link for ${route}`);
  }
  assert.match(source, /id="studio-explore"/);
});
