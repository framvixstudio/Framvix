import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('main website has no deployed-source client gallery Edge Function implementations', () => {
  for (const name of [
    'download-album',
    'invite-client',
    'public-wedding-stories',
    'set-gallery-passcode',
    'sign-media-url',
    'toggle-client-access',
    'verify-gallery-passcode',
  ]) {
    assert.equal(
      existsSync(new URL(`../supabase/functions/${name}/index.ts`, import.meta.url)),
      false,
      `client-only Edge Function source should be retired from the main website: ${name}`
    );
  }
});

test('main website authentication loads only studio profiles and roles', () => {
  const source = read('../src/contexts/AuthContext.tsx');
  assert.doesNotMatch(source, /ClientRow|clientRecord|from\('clients'\)/);
  assert.match(source, /from\('profiles'\)/);
  assert.match(source, /from\('user_roles'\)/);
  assert.match(source, /role === 'ADMIN' \|\| role === 'STAFF'/);
});

test('publication permissions remain staff-managed and relation-scoped in the database', () => {
  const migration = read('../supabase/migrations/20261207175732_security_hardening.sql');
  assert.match(migration, /DROP POLICY IF EXISTS pub_permissions_manage_own_or_staff/);
  assert.match(migration, /pub_permissions_staff_insert[\s\S]*private\.is_admin_or_staff/);
  assert.match(migration, /enforce_publication_permission_scope/);
});

test('privacy-consent rows cannot be updated by the browser or staff UI', () => {
  const migration = read('../supabase/migrations/20261207175732_security_hardening.sql');
  assert.match(migration, /DROP POLICY IF EXISTS privacy_consents_staff_update/);
});

test('main site never uses the former client portal routes or data lookup', () => {
  const app = read('../src/App.tsx');
  const auth = read('../src/contexts/AuthContext.tsx');
  assert.match(app, /LegacyClientHandoff/);
  assert.match(app, /https:\/\/lens\.framvix\.in\/client/);
  assert.doesNotMatch(app, /Portal(Login|Dashboard|Galleries|GalleryDetail)Page/);
  assert.doesNotMatch(auth, /from\('clients'\)|clientRecord/);
});
