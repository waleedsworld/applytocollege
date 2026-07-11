# Testing

Automated tests for the ApplyToCollege static site. No build step is required.

## Layout

```
tests/
  static-server.mjs      Zero-dependency static file server (also `npm run serve`)
  unit/                  Fast, network-free structural checks (node:test)
    pages.test.mjs       Titles, meta, shared navbar, script wiring, branding
    links.test.mjs       Every local src/href resolves to a real file
    assets.test.mjs      Site JS parses; contact form/backend contract
  e2e/                   Playwright browser tests (Chromium)
    smoke.spec.mjs       All pages load 200 with the correct title
    navigation.spec.mjs  Navbar moves the visitor between pages
    contact.spec.mjs     Contact form validation + AJAX submission path
    interactions.spec.mjs Back-to-top control and navbar rendering
```

## Running

```bash
npm install            # once, pulls @playwright/test
npm run test:unit      # unit tests only (fast, no browser)
npm run test:e2e       # Playwright e2e (auto-starts the static server)
npm test               # unit then e2e

# Preview the site locally
PORT=8871 npm run serve   # http://localhost:8871/
```

The e2e suite starts its own static server on `PORT` (default `8871`) via the
Playwright `webServer` config, so no manual server is needed. The contact-form
e2e relies on jQuery/Bootstrap loaded from CDN, so the e2e job needs network
access; the unit tests are fully offline.

## CI

`.github/workflows/ci.yml` runs the unit suite and the Playwright e2e suite on
every push to `main`/`enh/**` and on pull requests to `main`.
