const { test } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { createAuthServer } = require('./parent-auth.cjs');

test('parent API fails closed, verifies origin and password, expires and revokes sessions', async t => {
  const password = crypto.randomBytes(24).toString('hex');
  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = salt + ':' + crypto.scryptSync(password, salt, 64).toString('hex');
  let clock = Date.now();
  const origin = 'http://localhost:3000';
  const server = createAuthServer({ origin, passwordHash, secure: false, now: () => clock });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = 'http://127.0.0.1:' + server.address().port;
  const post = (path, data, headers = {}) => fetch(base + '/api/parent/' + path, {
    method: 'POST', headers: { origin, 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(data)
  });
  assert.equal((await fetch(base + '/api/parent/status')).status, 401);
  assert.equal((await post('login', { password }, { origin: 'https://other.example' })).status, 403);
  assert.equal((await post('login', { password: 'incorrect' })).status, 401);
  const login = await post('login', { password });
  assert.equal(login.status, 200);
  const header = login.headers.get('set-cookie');
  assert.match(header, /HttpOnly/);
  assert.match(header, /SameSite=Strict/);
  const cookie = header.split(';')[0];
  assert.equal((await fetch(base + '/api/parent/status', { headers: { cookie } })).status, 200);
  assert.equal((await post('logout', {}, { cookie })).status, 200);
  assert.equal((await fetch(base + '/api/parent/status', { headers: { cookie } })).status, 401);
  const next = await post('login', { password });
  const second = next.headers.get('set-cookie').split(';')[0];
  clock += 300001;
  assert.equal((await fetch(base + '/api/parent/status', { headers: { cookie: second } })).status, 401);
});

test('missing configuration and insecure production origins are rejected', () => {
  assert.throws(() => createAuthServer({}));
  assert.throws(() => createAuthServer({ origin: 'http://localhost:3000', passwordHash: 'x' }));
});
