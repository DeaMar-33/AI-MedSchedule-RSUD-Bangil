import test from 'node:test';
import assert from 'node:assert/strict';

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: (key) => store.delete(key),
    clear: () => store.clear(),
  };
}

globalThis.localStorage = createMemoryStorage();
const { AuthService } = await import('../assets/js/auth.js');

test('setupAdmin rejects 5-char password and accepts 6-char password', async () => {
  globalThis.localStorage.clear();
  const shortRes = await AuthService.setupAdmin('admin_dea', '12345', '12345');
  assert.equal(shortRes.ok, false);
  assert.match(shortRes.error, /6/);

  const okRes = await AuthService.setupAdmin('admin_dea', 'pass12', 'pass12', 'server-token-123456');
  assert.equal(okRes.ok, true);
  assert.equal(okRes.session.username, 'admin_dea');
});

test('changePassword rejects 5-char password and accepts 6-char password', async () => {
  const shortRes = await AuthService.changePassword('pass12', '12345', '12345');
  assert.equal(shortRes.ok, false);
  assert.match(shortRes.error, /6/);

  const okRes = await AuthService.changePassword('pass12', 'newpass', 'newpass');
  assert.equal(okRes.ok, true);
});

test('ensureDefaultAdmin seeds demo account dea / dea123@ when storage is empty', async () => {
  globalThis.localStorage.clear();
  assert.equal(AuthService.ensureDefaultAdmin(), true);
  const loginRes = await AuthService.login('dea', 'dea123@');
  assert.equal(loginRes.ok, true);
  assert.equal(loginRes.session.username, 'dea');
});
