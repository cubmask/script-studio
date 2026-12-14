# Part 7 — Deployment

Script Studio is a static site (HTML, JS, one WASM file, fonts). It needs no server code, database or secrets.

The only outside request it can make is the optional *Write new with Claude* generator, which calls `https://api.anthropic.com` from the browser with a key the user types in. If you add a Content-Security-Policy, allow that host in `connect-src` or the generator falls back to an error message; everything else keeps working.

## Run locally
```bash
npm ci            # Node 20+ (tested with Node 22)
npm run dev       # http://localhost:5173
```

## Production build
```bash
npm run build     # type-check + build to dist/
npm run preview   # serves dist/ at http://localhost:4173
```
`dist/` uses relative paths, so it can be served from any folder or sub-path. It must be served over HTTP(S) (opening `index.html` from disk blocks font and WASM loading). Any static server works, e.g. `python3 -m http.server -d dist 8080`.

## Private hosting options
- **Your own machine / LAN:** `npm run preview -- --host` or any static server; reachable only on your network.
- **Cloudflare Pages / Netlify / Vercel with access control** (Cloudflare Access, Netlify password, Vercel protection) — upload `dist/`.
- **GitHub Pages** is public for free accounts, so it does not meet "private by default".
The page sends `noindex, nofollow` to search engines.

## Status
No private instance has been deployed yet: no hosting target or repository was configured for this project. Nothing has been made public.

## Verifying a deployment
`CHROME_PATH=/path/to/chrome npm run test:e2e` runs the full browser suite against a local preview build. Against a remote URL, open it, switch through the eight languages and download one PDF per mode.
