# Deployment

The guest portal is static files (`dist/guest/browser` after `pnpm build`) plus
one requirement: **`/api/v1/guest/` must be served from the portal's own
origin**, proxied to the Hapu API. That keeps the guest session cookie
first-party (`SameSite=Strict`, path `/api/v1/guest`) and lets the CSP allow
`connect-src 'self'` only.

The supported way is the Docker image (nginx). A CDN alternative is described
at the end.

## Topology

```
guest's phone ──TLS──▶ load balancer / ingress ──▶ hapu-guest-portal (nginx :80)
                                                      ├─ /            static app (index.html no-store, hashed assets immutable)
                                                      ├─ /g/<secret>  index.html, not logged
                                                      ├─ /api/v1/guest/*  ──▶ API_UPSTREAM (the Hapu API)
                                                      └─ /api/*       404 (host API not reachable here)
```

Use a dedicated origin for guests, for example `https://guest.hapu.example`,
separate from the host dashboard. On the API set:

- `GUEST_PORTAL_URL=https://guest.hapu.example` (guest links are `${GUEST_PORTAL_URL}/g/<secret>`);
- `COOKIE_SECURE=true` (the session and XSRF cookies need HTTPS);
- trust the proxy chain (load balancer, then nginx) so rate limits see the guest's IP; nginx forwards `X-Forwarded-For`, `X-Forwarded-Proto`, `X-Forwarded-Host` and `X-Request-Id`.

## Docker image

```bash
docker build -t hapu-guest-portal .
docker run -d -p 8081:80 -e API_UPSTREAM=http://api:3000 hapu-guest-portal
```

| Variable       | Default           | Meaning                                                                         |
| -------------- | ----------------- | ------------------------------------------------------------------------------- |
| `API_UPSTREAM` | `http://api:3000` | Origin of the Hapu API, without a path. Only `/api/v1/guest/` is proxied to it. |

The image is `nginx:1.31.2` with:

- [`nginx/default.conf.template`](../nginx/default.conf.template), rendered at start-up by the image's envsubst step into `/etc/nginx/conf.d/default.conf` (only variables set in the environment are replaced, so nginx's own `$host`, `$request_id` … stay intact);
- [`nginx/security-headers.conf`](../nginx/security-headers.conf) in `/etc/nginx/snippets/`, included in **every** location (an `add_header` inside a location drops the server-level ones);
- `HEALTHCHECK` on `GET /healthz`.

`docker-compose.yml` runs the image next to hapu-host-platform's Docker stack
(it joins that project's `hapu` network): start the platform with
`docker compose --profile app up -d` there, then `docker compose up -d --build`
here; the portal is on `http://localhost:8081`.

### What the nginx template does

- Serves `index.html` for every app route with `Cache-Control: no-store` (it carries a per-response CSP nonce), and the hashed JavaScript, CSS and fonts with `public, max-age=31536000, immutable`. A missing chunk is a 404, never `index.html` served as JavaScript.
- Replaces `__CSP_NONCE__` in `index.html` with `$request_id` (`sub_filter`) and sends `style-src 'self' 'nonce-$request_id'`. See [security.md](security.md).
- Does not log `/g/` requests (the path is the link secret).
- Proxies `/api/v1/guest/` with a 60 s read timeout (unlocks wait for the lock's confirmation; the portal gives up at 45 s) and a 12 MB body limit (10 MB photos plus multipart overhead); refuses every other `/api/` path with 404.
- Compresses text responses (gzip) for roaming connections.

### TLS and HSTS

Terminate TLS in front of the container. The headers include
`Strict-Transport-Security: max-age=31536000` (ignored over plain HTTP); add
`includeSubDomains` and preload at the edge only if the whole domain is HTTPS.
Redirect HTTP to HTTPS at the edge.

### Rolling out a new version

Assets are content-hashed, so old and new versions coexist. A guest with the
old `index.html` open keeps working until a lazy chunk of the old build is
needed; keep the previous version's assets available for a while (or deploy
behind a load balancer that drains slowly). `index.html` is never cached, so a
reload always gets the current version.

## CDN alternative

The portal can also be served from a CDN or object storage, if the CDN can:

1. **Proxy `/api/v1/guest/*` to the API on the same hostname** (a CDN "origin
   group" or path-based routing). Do not call the API cross-origin: the cookies
   are `SameSite=Strict`, path-scoped, and the CSP allows `connect-src 'self'` only.
   Disable caching and request coalescing for that path, forward cookies, the
   `X-XSRF-TOKEN` and `Idempotency-Key` headers, and allow 12 MB request bodies
   and 60 s responses.
2. **Fall back to `index.html`** for every path that is not a file (`/stay`,
   `/g/<secret>`, `/open` …) with status 200, `Cache-Control: no-store`; cache
   `*.js`, `*.css`, `*.woff2` for a year as immutable.
3. **Send the security headers** of `nginx/security-headers.conf` on every
   response (a response-headers policy or an edge function).
4. **Handle the style nonce.** Either run an edge function that replaces
   `__CSP_NONCE__` in `index.html` with a fresh random value and sends the same
   value in the CSP (equivalent to the nginx setup), or, on a purely static
   CDN, use `style-src 'self' 'unsafe-inline'` instead of the nonce. The latter
   only relaxes styles (scripts stay `'self'`); prefer the edge function.
5. **Not log** request paths under `/g/`, or redact them, in CDN access logs.

## Checklist

- [ ] Portal origin is HTTPS, separate from the dashboard, with `/api/v1/guest` on the same origin
- [ ] API `GUEST_PORTAL_URL` is the portal origin; `COOKIE_SECURE=true`
- [ ] `curl -sI https://<portal>/stay` shows the CSP with a nonce, `Referrer-Policy: no-referrer`, `Cache-Control: no-store`
- [ ] `curl -s -o /dev/null -w '%{http_code}' https://<portal>/api/v1/orgs` is `404`
- [ ] `/g/` paths do not appear in any access log (edge, nginx, CDN)
- [ ] The end-to-end journey passes against the deployment (`E2E_CHECK_HEADERS=1`, see [testing.md](testing.md))
