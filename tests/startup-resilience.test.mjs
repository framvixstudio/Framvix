import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('public site has a visible startup fallback before React loads', () => {
  const html = read('../index.html');
  assert.match(html, /id="root">[\s\S]*?Loading the FRAMVIX experience/);
  assert.match(html, /<noscript>/);
});

test('public app render failures are caught and show a reload action instead of a blank page', () => {
  const entry = read('../src/main.tsx');
  assert.match(entry, /class AppErrorBoundary extends Component/);
  assert.match(entry, /getDerivedStateFromError/);
  assert.match(entry, /componentDidCatch/);
  assert.match(entry, /Reload FRAMVIX/);
});
