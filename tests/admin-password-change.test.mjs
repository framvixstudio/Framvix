import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('signed-in admin can change their password without entering the current password', () => {
  const page = read('../src/pages/admin/AdminSettingsPage.tsx');
  assert.match(page, /\{isAdmin && \([\s\S]*?handlePasswordChange/);
  assert.doesNotMatch(page, /admin-current-password|currentPassword/);
  assert.match(page, /minLength=\{8\}/);
  assert.match(page, /changePassword\(newPassword\)/);
  assert.match(page, /Admin password updated successfully/);
});

test('password update uses the active Supabase session and does not reauthenticate with a password', () => {
  const auth = read('../src/contexts/AuthContext.tsx');
  const start = auth.indexOf('const changePassword = useCallback');
  assert.notEqual(start, -1);
  const changeBlock = auth.slice(start, auth.indexOf('const refreshProfile', start));
  assert.match(changeBlock, /supabase\.auth\.updateUser\(\{ password: newPassword \}\)/);
  assert.doesNotMatch(changeBlock, /signInWithPassword|currentPassword/);
  assert.match(auth, /changePassword: \(newPassword: string\)/);
});

test('invitation and recovery password creation also accepts passwords from 8 characters', () => {
  const page = read('../src/pages/auth/SetPasswordPage.tsx');
  assert.match(page, /password\.length < 8/);
  assert.match(page, /minLength=\{8\}/);
  assert.match(page, /Use at least 8 characters/);
});
