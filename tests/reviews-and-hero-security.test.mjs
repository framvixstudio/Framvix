import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const migration = read('../supabase/migrations/20261219190052_home_hero_media_and_reviews.sql');
const intakeMigration = read('../supabase/migrations/20261219191854_allow_private_whatsapp_review_intake.sql');

test('public reviews require consent and remain pending until studio approval', () => {
  assert.match(migration, /status = 'PENDING'/);
  assert.match(migration, /publication_consent = TRUE/);
  assert.match(migration, /approved_at IS NULL/);
  assert.match(migration, /approved_by IS NULL/);
  assert.match(migration, /status <> 'APPROVED' OR publication_consent = TRUE/);
});

test('public review feed uses invoker security and only approved consented records', () => {
  assert.match(migration, /get_public_studio_reviews\(\)[\s\S]*?SECURITY INVOKER/);
  assert.match(migration, /WHERE reviews\.status = 'APPROVED'[\s\S]*?AND reviews\.publication_consent = TRUE/);
  assert.match(migration, /studio_reviews_public_read[\s\S]*?status = 'APPROVED' AND publication_consent = TRUE/);
});

test('public roles cannot select review contact or moderation columns', () => {
  assert.match(migration, /GRANT SELECT \([\s\S]*?public_name,[\s\S]*?is_featured\s*\)\s*ON TABLE public\.studio_reviews TO anon, authenticated/);
  assert.doesNotMatch(migration, /GRANT SELECT ON TABLE public\.studio_reviews TO anon/);
  assert.match(migration, /REVOKE ALL ON TABLE public\.studio_reviews FROM PUBLIC, anon, authenticated/);
});

test('admin can store private WhatsApp feedback while public submissions require consent', () => {
  assert.match(intakeMigration, /auth\.uid\(\) IS NOT NULL AND public\.is_admin_or_staff\(\)/);
  assert.match(intakeMigration, /OR publication_consent = TRUE/);
  assert.match(intakeMigration, /status = 'PENDING'/);
  assert.match(intakeMigration, /approved_at IS NULL/);
  assert.match(intakeMigration, /is_featured = FALSE/);
});

test('private review details are returned only by a guarded admin RPC', () => {
  assert.match(migration, /get_admin_studio_reviews\(\)[\s\S]*?SECURITY DEFINER/);
  assert.match(migration, /IF auth\.uid\(\) IS NULL OR NOT public\.is_admin_or_staff\(\)/);
  assert.match(migration, /REVOKE ALL ON FUNCTION public\.get_admin_studio_reviews\(\) FROM PUBLIC, anon/);
  assert.match(migration, /GRANT EXECUTE ON FUNCTION public\.get_admin_studio_reviews\(\) TO authenticated/);
});

test('hero media uploads are limited to admin-controlled home-hero objects', () => {
  assert.match(migration, /framvix-public-site/);
  assert.match(migration, /name LIKE 'home-hero\/%'/);
  assert.match(migration, /AND public\.is_admin\(\)/);
  assert.doesNotMatch(migration, /framvix-previews.*public|framvix-originals.*public/);
});

test('homepage and admin screens are wired to the same hero media setting', () => {
  const hero = read('../src/components/CinematicHero.tsx');
  const settings = read('../src/pages/admin/AdminSettingsPage.tsx');
  assert.match(hero, /home_hero_media/);
  assert.match(hero, /autoPlay muted loop playsInline/);
  assert.match(settings, /home_hero_media/);
  assert.match(settings, /supabase\.storage\s*\.from\('framvix-public-site'\)/);
});

test('public review forms and admin moderation use the expected secure paths', () => {
  const form = read('../src/components/ReviewForm.tsx');
  const feed = read('../src/components/ReviewsSection.tsx');
  const admin = read('../src/pages/admin/AdminReviewsPage.tsx');
  assert.match(form, /publication_consent: true/);
  assert.match(form, /from\('studio_reviews'\)\.insert/);
  assert.doesNotMatch(form, /status:\s*'APPROVED'/);
  assert.match(feed, /get_public_studio_reviews/);
  assert.match(admin, /get_admin_studio_reviews/);
  assert.match(admin, /publication_consent/);
});

test('public navigation keeps client login but does not advertise studio admin', () => {
  const navbar = read('../src/components/Navbar.tsx');
  const footer = read('../src/components/Footer.tsx');
  assert.match(navbar, /\/portal\/login/);
  assert.doesNotMatch(navbar, /\/admin\/login|Studio Admin/);
  assert.doesNotMatch(footer, /Studio admin|\/admin\/login/);
});


test('Google Business Profile is linked from contact, footer, reviews, and local business metadata', () => {
  const config = read('../src/data/siteConfig.ts');
  const footer = read('../src/components/Footer.tsx');
  const contact = read('../src/pages/ContactPage.tsx');
  const reviews = read('../src/components/ReviewsSection.tsx');
  const seo = read('../src/components/SEO.tsx');

  assert.match(config, /googleBusinessUrl: 'https:\/\/maps\.app\.goo\.gl\/CVj1gtFbSnv6L11x7'/);
  assert.match(footer, /href={siteConfig\.googleBusinessUrl}/);
  assert.match(contact, /Find FRAMVIX on Google Maps/);
  assert.match(reviews, /Read reviews on Google/);
  assert.match(reviews, /href={siteConfig\.googleBusinessUrl}/);
  assert.match(seo, /hasMap: siteConfig\.googleBusinessUrl/);
});


test('homepage CMS uploads stay inside the existing admin-only Storage RLS prefix', () => {
  const cms = read('../src/pages/admin/AdminWebsitePage.tsx');
  assert.match(cms, /home-hero\/homepage\//);
  assert.match(migration, /name LIKE 'home-hero\/%'/);
  assert.match(cms, /Could not save website content/);
  assert.match(cms, /select\('key, updated_at'\)\.single\(\)/);
});

test('homepage CMS refresh avoids duplicate Realtime subscriptions and refreshes on return', () => {
  const hook = read('../src/hooks/useHomepageContent.ts');
  assert.doesNotMatch(hook, /postgres_changes|\.channel\(/);
  assert.match(hook, /\.eq\('key', 'homepage_content'\)/);
  assert.match(hook, /window\.addEventListener\('focus'/);
  assert.match(hook, /visibilitychange/);
  assert.match(hook, /loadInFlight/);
  assert.match(hook, /Homepage content refresh failed/);
});

test('founder identity and portrait are managed through the homepage CMS', () => {
  const config = read('../src/data/siteConfig.ts');
  const about = read('../src/pages/AboutPage.tsx');
  assert.match(config, /founderName: 'Kaushal Prajapati'/);
  assert.match(config, /founderHandle: '@HackerKD'/);
  assert.match(config, /founderInstagramUrl: 'https:\/\/www\.instagram\.com\/HackerKD\/'/);
  assert.match(about, /useHomepageContent/);
  assert.match(about, /founderProfile\?\.imageUrl/);
  assert.match(about, /founderInstagramUrl/);
});

test('celebration category card text stays light and readable over photography', () => {
  const styles = read('../src/styles/playful-editorial.css');
  assert.match(styles, /section\.fvx-home-categories-section \.fvx-category-card h3[\s\S]*?color: #fff !important/);
  assert.match(styles, /section\.fvx-home-categories-section \.fvx-category-card p[\s\S]*?rgba\(255,255,255,\.9\)/);
});

test('homepage and footer avoid repeating multiple contact actions', () => {
  const home = read('../src/pages/HomePage.tsx');
  const hero = read('../src/components/CinematicHero.tsx');
  const footer = read('../src/components/Footer.tsx');
  assert.doesNotMatch(home, /BookingCTA/);
  assert.match(hero, /to="\/contact"/);
  assert.equal((footer.match(/to="\/contact"/g) ?? []).length, 1);
  assert.doesNotMatch(footer, /Tell us about your event/);
});


test('public review feed has only the extra filter-column grants it needs', () => {
  const grant = read('../supabase/migrations/20261220060209_grant_public_review_filter_columns.sql');
  assert.match(grant, /GRANT SELECT \(status, publication_consent\)/);
  assert.match(grant, /TO anon, authenticated/);
  assert.doesNotMatch(grant, /GRANT SELECT ON TABLE public\.studio_reviews TO anon/);
  assert.match(migration, /GRANT SELECT \([\s\S]*?public_name,[\s\S]*?is_featured\s*\)\s*ON TABLE public\.studio_reviews TO anon, authenticated/);
});
