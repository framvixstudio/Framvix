import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('public website CMS keeps drafts private and publishes only approved items', () => {
  const cms = read('../src/pages/admin/AdminContentPage.tsx');
  const hook = read('../src/hooks/usePublicWebsiteContent.ts');
  const types = read('../src/types/websiteContent.ts');
  assert.match(cms, /PRIVATE_WEBSITE_CONTENT_KEY/);
  assert.match(cms, /is_public: false/);
  assert.match(cms, /is_public: true/);
  assert.match(cms, /frames: next\.frames\.filter\(\(item\) => item\.published\)/);
  assert.match(cms, /stories: next\.stories\.filter\(\(item\) => item\.published\)/);
  assert.match(cms, /films: next\.films\.filter\(\(item\) => item\.published\)/);
  assert.match(hook, /\.eq\('is_public', true\)/);
  assert.match(types, /normalizePublicWebsiteContent/);
});

test('public website media storage is limited to the portfolio prefix and admins', () => {
  const migration = read('../supabase/migrations/20261221000100_public_website_content_cms.sql');
  const cms = read('../src/pages/admin/AdminContentPage.tsx');
  assert.match(migration, /framvix-public-site/);
  assert.match(migration, /name LIKE 'portfolio\/%'/);
  assert.match(migration, /public\.is_admin\(\)/);
  assert.doesNotMatch(migration, /framvix-previews|framvix-originals/);
  assert.match(cms, /portfolio\//);
  assert.match(cms, /permissionConfirmed/);
  assert.match(cms, /upsert: false/);
});

test('public Work, Stories and Films are connected to the published CMS feed', () => {
  for (const path of ['../src/pages/WorkPage.tsx', '../src/pages/StoriesPage.tsx', '../src/pages/FilmsPage.tsx']) {
    assert.match(read(path), /usePublicWebsiteContent/);
  }
  assert.match(read('../src/pages/StoryDetailPage.tsx'), /managedStory/);
});

test('contact form identifies Supabase as a delivery path and confirms successful submission in a dialog', () => {
  const contact = read('../src/pages/ContactPage.tsx');
  assert.match(contact, /backendConfigured = endpointConfigured \|\| Boolean\(supabase && isSupabaseConfigured\)/);
  assert.match(contact, /from\('inquiries'\)\.insert/);
  assert.match(contact, /role="dialog"/);
  assert.match(contact, /aria-modal="true"/);
  assert.match(contact, /Inquiry received/);
});

test('public enquiry inbox exposes errors, empty states and safe status updates', () => {
  const admin = read('../src/pages/admin/AdminInquiriesPage.tsx');
  assert.match(admin, /setLoadError/);
  assert.match(admin, /Your inbox is clear/);
  assert.match(admin, /loadInquiries/);
  assert.ok(admin.includes("from('inquiries').update"));
  assert.match(admin, /ARCHIVED/);
  assert.ok(!admin.includes("from('clients')"));
  assert.ok(!admin.includes("from('albums')"));
  assert.ok(!admin.includes("from('media_assets')"));
});
