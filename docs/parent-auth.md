# Parent authentication setup

The old browser-bundled password is retired. Rotate it anywhere it was reused.
Removing it from the current files does not remove it from Git history, forks,
caches or deployed bundles. Rebuild and redeploy after reviewing this change.

## Local development

Requires Node 18 or newer. Generate a fresh password hash without passing the
password as a command argument (the command reads stdin):

    node server/hash-password.cjs

Enter a new password, then end stdin (Ctrl-D on Unix). Input may be visible in
your terminal; use a trusted terminal. Store only the resulting hash in a
private environment variable, never in source control.

Set PARENT_PASSWORD_HASH to that hash and PARENT_ORIGIN to
http://localhost:3000, then run `npm run auth:server` in a separate terminal
and `npm start` for the React dev server. The dev proxy forwards /api to port
3001. No default password is provided. Without the API, parent verification
fails closed. Run `npm test` for the authentication API tests.

## Deployment and limits

Run the API behind an HTTPS reverse proxy on the same origin as the frontend,
routing /api/parent/ to the Node process. Set NODE_ENV=production,
PARENT_ORIGIN to the exact HTTPS origin and PARENT_PASSWORD_HASH in the
server's secret configuration. The cookie is Secure, HttpOnly and SameSite=Strict.
The server uses in-memory five-minute sessions and per-address login limits:
restart invalidates sessions. For multiple instances, use a shared session
store and a trusted-proxy-aware distributed rate limiter. Do not expose the
development server to the internet.

This is an authentication foundation, not a complete migration of data
authorization. The prototype still keeps lesson history and notifications in
browser localStorage, which anyone with access to that browser can read or
modify. Before using real sensitive data on shared devices, move it to a
server-side datastore and require a verified parent session and ownership
checks on every protected endpoint. UI flags are not an authorization boundary.
The current React app is a splash-screen prototype; the legacy ParentAuth class
is not mounted by App.js. Wire it into the intended application flow before
claiming end-to-end parent login works.
