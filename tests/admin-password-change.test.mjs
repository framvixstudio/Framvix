import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('admin password change is available from the signed-in settings page only to admins', () => {
  const page = read('../src/pages/admin/AdminSettingsPage.tsx');
  assert.match(page, /\{isAdmin && \([\s\S]*?handlePasswordChange/);
  assert.match(page, /autoComplete="current-password"/);
  assert.match(page, /autoComplete="new-password"/);
  assert.match(page, /minLength=\{12\}/);
  assert.match(page, /changePassword\(currentPassword, newPassword\)/);
  assert.match(page, /Admin password updated successfully/);
});

test('password update verifies the current signed-in identity before changing the password', () => {
  const auth = read('../src/contexts/AuthContext.tsx');
  const start = auth.indexOf('const changePassword = useCallback');
  assert.notEqual(start, -1);
  const changeBlock = auth.slice(start, auth.indexOf('const refreshProfile', start));
  const verifyAt = changeBlock.indexOf('signInWithPassword');
  const updateAt = changeBlock.indexOf('updateUser({ password: newPassword })');
  assert.ok(verifyAt >= 0, 'current password must be re-verified');
  assert.ok(updateAt > verifyAt, 'new password must only be saved after re-verification');
  assert.match(changeBlock, /verified\.user\?\.id !== activeUser\.id/);
  assert.match(changeBlock, /Current password is incorrect/);
  assert.match(auth, /changePassword: \(currentPassword: string, newPassword: string\)/);
});
