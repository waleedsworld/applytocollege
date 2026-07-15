# ApplyToCollege 🎓

<p>
  <img alt="Static site" src="https://img.shields.io/badge/type-static%20site-FDAC53">
  <img alt="No build step" src="https://img.shields.io/badge/build-none-brightgreen">
  <img alt="HTML5" src="https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white">
  <img alt="Bootstrap" src="https://img.shields.io/badge/Bootstrap-7952B3?logo=bootstrap&logoColor=white">
  <img alt="Tested with Playwright" src="https://img.shields.io/badge/tested%20with-Playwright-2EAD33?logo=playwright&logoColor=white">
  <img alt="License CC BY 4.0" src="https://img.shields.io/badge/license-CC%20BY%204.0-blue">
  <img alt="PRs welcome" src="https://img.shields.io/badge/PRs-welcome-brightgreen">
</p>

> **Small wins, big futures.** A fast, framework-free marketing site for a college-counselling & study-abroad mentorship service — now with an interactive **Admissions Readiness** tool that scores a student's profile right in the browser.

<p align="center">
  <img src="docs/media/demo.gif" alt="ApplyToCollege in action — landing page then the interactive Admissions Readiness Assessment scoring a student's profile" width="820">
</p>

<p align="center"><em>Landing page → the interactive Readiness Assessment, scored live in the browser. No backend, no build step.</em></p>

**Live demo:** _deploying soon._ &nbsp;•&nbsp; **Try it locally in 30 seconds:**

```bash
git clone https://github.com/waleedsworld/applytocollege.git && cd applytocollege && python3 -m http.server 5608
# then open http://localhost:5608
```

ApplyToCollege is a dependency-light **static website** for a college admissions consultancy. It walks prospective students through everything from profile building and university shortlisting to essays, scholarships and financial aid — for USA, UK and Canada admissions. No framework, no build step, no server required: just open it in a browser and go.

Built on the excellent (CC-BY-licensed) open **DotCom** HTML template by [HTML Codex](https://htmlcodex.com), then rebranded, rewritten and re-tuned into the ApplyToCollege experience. Credit where credit's due — see [Attribution](#-attribution).

---

## 🌟 What's new in this release

This iteration turns a pretty brochure into an actual *tool* — and hardens everything around it.

- **🧭 Admissions Readiness Assessment** — a friendly 8-step wizard (`assessment.html`) that scores a student's profile across academics, testing, activities, essays and timeline, then hands back a personalised readiness band with next-step guidance. Progress is saved to `localStorage`, so you can close the tab and pick up where you left off. 100% client-side, zero dependencies.
- **⚡ Readiness Quiz** — a quicker gut-check companion (`quiz.html`): a few sharp questions, an instant readiness score and a nudge toward the right mentorship plan.
- **🎨 UI enhancement layer** — subtle micro-interactions, hover-lift cards, a scroll progress ring, sticky-nav polish and a legibility fix, all bolted on via `css/enhance.css` + `js/enhance.js` without touching the base theme.
- **📱 Mobile & touch hardening** — 44px minimum touch targets, iOS zoom-on-input fixes and safer tap behaviour (`css/robustness.css`).
- **♿ Accessibility & performance pass** — skip-to-content link, ARIA-labelled nav/carousel/forms, deferred scripts, `loading="lazy"` + `fetchpriority` on imagery, and visible focus rings across every page.
- **🔀 A/B hero variants** — two swappable landing heroes behind a `?variant=b` toggle (see below).
- **🔎 Share- & search-ready** — Open Graph / Twitter cards, JSON-LD, a full favicon set, `site.webmanifest`, `sitemap.xml` and `robots.txt`.
- **🧪 Automated test suite + CI** — Node unit tests and Playwright end-to-end specs, wired to GitHub Actions.

## ✨ Core features

- **Multi-page site** — Home, About, Services, Pricing, Blog (grid + detail) and Contact.
- **Rotating hero carousel** — three slides pitching counselling, 1-on-1 mentorship and study-abroad help, with working prev/next controls and indicators.
- **Services showcase** — profile building, university choice, college essays & personal statements, and scholarships/financial aid.
- **Animated stat counters** — years of experience, acceptances, happy students and completed applications count up as you scroll.
- **Client testimonials** — a swipeable carousel of student reviews.
- **Contact form** — front-end validated, ready to wire to the included PHP mail handler.
- **Mobile-first & responsive** — collapses cleanly to a hamburger nav; hero text and imagery re-scale for phones.

## 🖼️ Screenshots

| Home (desktop) | Readiness Assessment (in action) |
| :---: | :---: |
| ![Home page](docs/media/screenshot-desktop-light.png) | ![Assessment tool mid-quiz](docs/media/screenshot-assessment.png) |

| Home (mobile) | Services |
| :---: | :---: |
| ![Mobile home](docs/media/screenshot-mobile.png) | ![Services page](docs/media/services-desktop.png) |

## 🧭 The Admissions Readiness tool

The headline addition. Two self-contained, dependency-free tools help a visitor gauge where they stand *before* they ever fill in the contact form:

| Tool | Page | What it does |
| :-- | :-- | :-- |
| **Assessment** | `assessment.html` | An 8-step wizard covering academics, testing, activities, essays and timeline. Weighted scoring produces a readiness band and tailored next steps. Progress auto-saves to `localStorage` — refresh-proof. |
| **Quiz** | `quiz.html` | A short "how ready are you?" gut-check with an instant score and a plan recommendation. |

Both run **entirely in the browser** — no API keys, no server, no tracking. The scoring logic lives in `js/assessment.js` and `js/quiz.js` and is easy to re-weight for a different admissions model.

## 🧪 A/B landing-page variants

The home page ships with **two swappable hero designs** so you can test which one converts better — no build step, no analytics vendor lock-in.

| Variant | How to see it | What it is |
| :-- | :-- | :-- |
| **A** (default) | `index.html` | The rotating three-slide carousel hero. |
| **B** | `index.html?variant=b` | A static split hero: bold single headline, two-column layout with hero image, a **dual CTA** and an inline stats strip. |

- `js/variant.js` reads the `?variant=` query string, shows the matching hero and hides the other.
- The choice is remembered in `localStorage`, so a visitor stays in the same bucket on later visits — the basis for a real A/B split.
- Force a bucket with `?variant=a` / `?variant=b`; clear it with `?variant=reset`. A corner badge names the active variant while you test.

## 🚀 Quick start (beginner-friendly)

You don't need Node, npm or any toolchain to *run* the site — it's plain HTML, CSS and a sprinkle of jQuery.

**Option A — just double-click.** Open `index.html` in your browser. Done. (Some browsers are picky about the contact form over `file://`, so for the full experience use Option B.)

**Option B — run a tiny local server** (recommended):

```bash
git clone https://github.com/waleedsworld/applytocollege.git
cd applytocollege
python3 -m http.server 5608     # Python ships on most machines
```

Then visit **http://localhost:5608** and click around. Change the port if `5608` is busy. Prefer Node? `npx serve .` works just as well.

## 🧪 Running the tests

The optional test suite needs Node (for tooling only — the site itself stays dependency-free):

```bash
npm install
npm run test:unit    # Node built-in test runner: pages, links, assets
npm run test:e2e     # Playwright: navigation, contact form, interactions, smoke
npm test             # both
```

CI runs the same suite on every push via `.github/workflows/ci.yml`. See `TESTING.md` for details.

## 📬 Wiring up the contact form

The contact form posts to `mail/contact.php`. To make it actually send email:

1. Host the site somewhere that runs PHP (most shared hosts do).
2. Open `mail/contact.php` and set the recipient: `$to = "info@example.com";`
3. Submissions land in your inbox.

On a static host (GitHub Pages, Netlify, Cloudflare Pages), swap the PHP handler for a form service (Formspree, Basin, Netlify Forms) — the front-end validation in `mail/contact.js` keeps working.

## 🗂️ Project structure

```
applytocollege/
├── index.html          # Home (+ A/B hero variants)
├── assessment.html     # 🆕 8-step Admissions Readiness Assessment
├── quiz.html           # 🆕 Quick Readiness Quiz
├── about.html          # About / team / why-us
├── service.html        # Services detail
├── pricing.html        # Mentorship plans
├── blog.html           # Blog grid
├── single.html         # Blog article detail
├── contact.html        # Contact + form
├── robots.txt          # Crawl rules + sitemap pointer
├── sitemap.xml         # All public URLs
├── site.webmanifest    # PWA metadata + app icons
├── css/                # style.css + enhance.css, robustness.css, a11y.css, variant.css
├── scss/               # Source SCSS (bootstrap + style.scss)
├── js/                 # main.js, assessment.js, quiz.js, enhance.js, variant.js
├── lib/                # owlcarousel, waypoints, counterup, easing
├── mail/               # contact form JS + PHP handler
├── tests/              # 🆕 unit + Playwright e2e specs
├── img/                # Imagery + favicons + share image
└── docs/media/         # README GIF + screenshots
```

## 🎨 Customising

- **Brand colour** lives in `css/style.css` as the `--primary` variable (`#FDAC53`, a warm apricot). Change it once, it re-tints the whole site.
- **Copy** is all inline in the `.html` files — edit in place, no compile needed.
- **Styles** can be edited directly in `css/style.css`, or recompiled from `scss/style.scss` if you'd rather work in SCSS.
- **Scoring model** for the readiness tools lives in `js/assessment.js` / `js/quiz.js` — re-weight the option points to match your own admissions rubric.

## 🔎 SEO & social sharing

The site ships share-ready and search-ready out of the box:

- **Rich link previews** — Open Graph + Twitter Card tags and a 1200×630 share image (`img/og-image.jpg`) on every page.
- **Structured data** — JSON-LD `EducationalOrganization` on the home page and `BreadcrumbList` on inner pages.
- **Crawlable** — `robots.txt`, `sitemap.xml` and per-page `<link rel="canonical">`.
- **Installable (PWA-lite)** — `site.webmanifest` + a full favicon/app-icon set means phones can "Add to Home Screen" with a real apricot 🎓 icon and `theme-color`.

> **Deploying to your own domain?** The production base URL is `https://applytocollege.pages.dev`. If you host elsewhere, find-and-replace that string across the `.html` files, `robots.txt` and `sitemap.xml` — it's the only value that needs to change.

## 🧾 Attribution

The visual scaffolding started life as the free **DotCom – Creative Agency** template by **[HTML Codex](https://htmlcodex.com)**, distributed under a Creative Commons Attribution 4.0 licence. Per that licence, attribution is preserved in `LICENSE.txt` and in each page footer. All ApplyToCollege branding, copy, structure changes and enhancements are this project's own.

## 📄 License

Template base: CC BY 4.0 (HTML Codex) — see `LICENSE.txt`. Project-specific content and modifications are provided for ApplyToCollege's use.

---

Made with care, caffeine, and a healthy respect for deadlines. Go get that acceptance letter. 🎓
