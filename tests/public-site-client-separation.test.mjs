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
