import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('main app has no client portal pages or client operations routes', () => {
  const app = read('../src/App.tsx');
  assert.doesNotMatch(app, /Portal(Login|Dashboard|Events|Galleries|GalleryDetail|Downloads|Settings|ForgotPassword)Page/);
  assert.doesNotMatch(app, /Admin(Bookings|Calendar|Clients|Projects|Galleries|Media|Deliveries|Consents)Page/);
  for (const path of ['/admin/bookings', '/admin/calendar', '/admin/clients', '/admin/projects', '/admin/galleries', '/admin/media', '/admin/deliveries', '/admin/consents']) {
    assert.ok(!app.includes(`path="${path}"`), `unexpected client operations route ${path}`);
  }
  assert.match(app, /path="\/portal\/\*"/);
  assert.match(app, /LegacyClientHandoff/);
  assert.match(app, /https:\/\/lens\.framvix\.in\/client/);
  assert.match(app, /AdminInquiriesPage/);
});

test('main-site authentication never fetches client records', () => {
  const auth = read('../src/contexts/AuthContext.tsx');
  const protectedRoute = read('../src/components/ProtectedRoute.tsx');
  assert.doesNotMatch(auth, /ClientRow|clientRecord|from\('clients'\)/);
  assert.doesNotMatch(protectedRoute, /portal\/dashboard|Client Portal/);
  assert.match(auth, /role === 'ADMIN' \|\| role === 'STAFF'/);
});

test('public Stories page uses website editorial content, not private project albums', () => {
  const stories = read('../src/pages/StoriesPage.tsx');
  assert.doesNotMatch(stories, /public-wedding-stories|PublicStorySummary|publicStories|stories\/project/);
  assert.match(stories, /usePublicWebsiteContent|websiteContent/);
});

test('public contact form still records brand enquiries and admin has a dedicated enquiry inbox', () => {
  const contact = read('../src/pages/ContactPage.tsx');
  const inbox = read('../src/pages/admin/AdminInquiriesPage.tsx');
  assert.match(contact, /from\('inquiries'\)\.insert/);
  assert.match(inbox, /from\('inquiries'\)/);
  assert.doesNotMatch(inbox, /from\('bookings'\)|from\('clients'\)|from\('albums'\)|from\('media_assets'\)/);
  assert.match(inbox, /ARCHIVED/);
});

test('public navigation hands private client gallery access to Lens', () => {
  const navbar = read('../src/components/Navbar.tsx');
  const footer = read('../src/components/Footer.tsx');
  assert.match(navbar, /href="https:\/\/lens\.framvix\.in\/client"/);
  assert.match(footer, /href="https:\/\/lens\.framvix\.in\/client"/);
  assert.doesNotMatch(navbar, /to="\/portal\/login"/);
  assert.doesNotMatch(footer, /to="\/portal\/login"/);
});

test('main-site admin navigation has no private gallery or client operations sections', () => {
  const layout = read('../src/components/admin/AdminLayout.tsx');
  const dashboard = read('../src/pages/admin/AdminDashboardPage.tsx');
  assert.match(layout, /\/admin\/inquiries/);
  for (const path of ['/admin/clients', '/admin/projects', '/admin/galleries', '/admin/media', '/admin/deliveries', '/admin/calendar', '/admin/bookings', '/admin/consents']) {
    assert.ok(!layout.includes(path), `unexpected admin navigation path ${path}`);
    assert.ok(!dashboard.includes(path), `unexpected dashboard link ${path}`);
  }
});

test('demo-data cleanup targets client-role records and never deletes studio admins', () => {
  const migration = read('../supabase/migrations/20261224000100_remove_main_site_demo_client_workspace.sql');
  assert.ok(migration.includes("WHERE r.role = 'CLIENT'"));
  assert.ok(migration.includes('demo_project_ids uuid[]'));
  assert.ok(migration.includes('demo_album_ids uuid[]'));
  assert.ok(migration.includes('WHERE album_id = ANY(demo_album_ids)'));
  assert.ok(migration.includes('DELETE FROM auth.users'));
  assert.ok(migration.includes('id = ANY(demo_client_user_ids)'));
  assert.ok(!migration.includes('album_id IN (SELECT id FROM public.albums)'));
  assert.ok(!/DELETE FROM public\.(site_settings|studio_reviews|inquiries|cookie_preferences)/.test(migration));
  assert.ok(!migration.includes('DELETE FROM storage.objects'));
});

test('demo media cleanup is restricted to the exact private demo album prefix', () => {
  const script = read('../scripts/cleanup-main-site-demo-client-storage.ps1');
  const bucketBlock = script.match(/\$ClientDemoBuckets = @\(([\s\S]*?)\)/)?.[1] ?? '';
  assert.match(bucketBlock, /framvix-originals/);
  assert.match(bucketBlock, /framvix-previews/);
  assert.doesNotMatch(bucketBlock, /framvix-public-site/);
  assert.ok(script.includes("cec04aec-5493-42a0-9926-7076778e218f/b973538e-9276-44ca-918c-065fadef77ef"));
  assert.match(script, /\$SupabaseExecutable storage rm -r/);
  assert.doesNotMatch(script, /npx supabase/);
  assert.match(script, /DELETE FRAMVIX DEMO CLIENT MEDIA/);
  assert.doesNotMatch(script, /DELETE FROM storage\.objects/i);
  assert.ok(!script.includes('storage rm -r "ss:///$Bucket" '));
});
