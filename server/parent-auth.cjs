// Single-process parent authentication API. Run behind HTTPS in production.
const http = require('node:http');
const crypto = require('node:crypto');
const { promisify } = require('node:util');
const scrypt = promisify(crypto.scrypt);

function createAuthServer({ origin, passwordHash, secure = true, now = Date.now }) {
  if (!origin || new URL(origin).origin !== origin) throw new Error('Set PARENT_ORIGIN to an exact origin');
  if (secure && !origin.startsWith('https://')) throw new Error('Production origin must use HTTPS');
  if (!/^[a-f0-9]{32}:[a-f0-9]{128}$/.test(passwordHash || '')) throw new Error('Set a valid PARENT_PASSWORD_HASH');
  const [salt, hash] = passwordHash.split(':');
  const sessions = new Map(), attempts = new Map();
  const ttl = 5 * 60 * 1000;
  const cookie = (value, age) => 'parent_session=' + value + '; Path=/; HttpOnly; SameSite=Strict; Max-Age=' + age + (secure ? '; Secure' : '');
  const tokenFrom = req => (req.headers.cookie || '').split(';').map(x => x.trim()).find(x => x.startsWith('parent_session='))?.slice(15);
  const active = req => {
    const token = tokenFrom(req), expiry = sessions.get(token);
    if (!expiry || expiry <= now()) { sessions.delete(token); return false; }
    return true;
  };
  const prune = () => {
    for (const [k, v] of sessions) if (v <= now()) sessions.delete(k);
    for (const [k, v] of attempts) if (v.until <= now()) attempts.delete(k);
  };
  const server = http.createServer(async (req, res) => {
    const reply = (status, body, headers = {}) => {
      res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers });
      res.end(JSON.stringify(body));
    };
    const path = (req.url || '').split('?')[0];
    if (!path.startsWith('/api/parent/')) return reply(404, { error: 'Not found' });
    if (req.method === 'GET' && path === '/api/parent/status') {
      return active(req) ? reply(200, { authorized: true }) : reply(401, { error: 'Unauthorized' });
    }
    if (req.method === 'GET' && path === '/api/parent/session') return reply(200, { authenticated: active(req) });
    if (req.method !== 'POST') return reply(405, { error: 'Method not allowed' });
    if (req.headers.origin !== origin || req.headers['content-type']?.split(';')[0] !== 'application/json')
      return reply(403, { error: 'Forbidden' });
    if (path === '/api/parent/logout') {
      sessions.delete(tokenFrom(req));
      return reply(200, { authenticated: false }, { 'Set-Cookie': cookie('', 0) });
    }
    if (path !== '/api/parent/login') return reply(404, { error: 'Not found' });
    prune();
    const ip = req.socket.remoteAddress || 'unknown';
    const entry = attempts.get(ip) || { count: 0, until: now() + 60000 };
    if (entry.count >= 5 || attempts.size > 10000) return reply(429, { error: 'Try again later' });
    entry.count++; attempts.set(ip, entry);
    let body = '';
    try {
      for await (const chunk of req) {
        body += chunk.toString();
        if (Buffer.byteLength(body) > 2048) return reply(413, { error: 'Request too large' });
      }
      const { password } = JSON.parse(body);
      if (typeof password !== 'string' || password.length > 256 || !password)
        return reply(400, { error: 'Invalid request' });
      const derived = await scrypt(password, salt, 64);
      if (!crypto.timingSafeEqual(derived, Buffer.from(hash, 'hex'))) return reply(401, { error: 'Invalid credentials' });
      attempts.delete(ip);
      sessions.delete(tokenFrom(req));
      if (sessions.size >= 10000) return reply(503, { error: 'Unavailable' });
      const token = crypto.randomBytes(32).toString('hex');
      sessions.set(token, now() + ttl);
      return reply(200, { authenticated: true }, { 'Set-Cookie': cookie(token, ttl / 1000) });
    } catch { if (!res.headersSent) reply(400, { error: 'Invalid request' }); }
  });
  server.requestTimeout = 10000;
  return server;
}

module.exports = { createAuthServer };
if (require.main === module) {
  if (process.argv.includes('--development') && (!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(process.env.PARENT_ORIGIN || '') || (process.env.HOST && process.env.HOST !== '127.0.0.1'))) throw new Error('Development mode is loopback only');
  const server = createAuthServer({
    origin: process.env.PARENT_ORIGIN,
    passwordHash: process.env.PARENT_PASSWORD_HASH,
    secure: !process.argv.includes('--development')
  });
  server.listen(Number(process.env.PORT || 3001), process.env.HOST || '127.0.0.1');
}
