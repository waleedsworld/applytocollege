# ApplyToCollege 🎓

> Small wins, big futures — a friendly marketing site for a college-counselling & study-abroad mentorship service.

ApplyToCollege is a fast, dependency-light **static website** for a college admissions consultancy. It walks prospective students through everything from profile building and university shortlisting to essays, scholarships and financial aid — for USA, UK and Canada admissions. No framework, no build step, no server required: just open it in a browser and go.

Built on the excellent (and MIT-friendly, CC-BY-licensed) open **DotCom** HTML template by [HTML Codex](https://htmlcodex.com), then rebranded, rewritten and re-tuned into the ApplyToCollege experience. Credit where credit's due — see [Attribution](#-attribution).

---

## ✨ Features

- **Multi-page site** — Home, About, Services, Pricing, Blog (grid + detail) and Contact.
- **Rotating hero carousel** — three slides pitching counselling, 1-on-1 mentorship and study-abroad help, with working prev/next controls and indicators.
- **Services showcase** — profile building, university choice, college essays & personal statements, and scholarships/financial aid.
- **Animated stat counters** — years of experience, acceptances, happy students and completed applications count up as you scroll.
- **Client testimonials** — a swipeable carousel of student reviews.
- **Contact form** — front-end validated, ready to wire to the included PHP mail handler.
- **Mobile-first & responsive** — collapses cleanly to a hamburger nav; hero text and imagery re-scale for phones.
- **Little touches** — smooth anchor scrolling, hover-lift cards, button micro-interactions and accessible focus outlines.

## 🖼️ Screenshots

| Home (desktop) | Services |
| :---: | :---: |
| ![Home page](docs/media/home-desktop.png) | ![Services page](docs/media/services-desktop.png) |

| Pricing | Home (mobile) |
| :---: | :---: |
| ![Pricing page](docs/media/pricing-desktop.png) | ![Mobile home](docs/media/home-mobile.png) |

## 🚀 Quick start (beginner-friendly)

You don't need Node, npm or any toolchain — this is plain HTML, CSS and a sprinkle of jQuery.

**Option A — just double-click.** Open `index.html` in your browser. Done. (Some browsers are picky about the contact form over `file://`, so for the full experience use Option B.)

**Option B — run a tiny local server** (recommended):

```bash
# clone it
git clone https://github.com/waleedsworld/applytocollege.git
cd applytocollege

# serve it (Python 3 ships on most machines)
python3 -m http.server 5608
```

Then visit **http://localhost:5608** and click around. Change the port if `5608` is busy.

> Prefer Node? `npx serve .` works just as well.

## 📬 Wiring up the contact form

The contact form posts to `mail/contact.php`. To make it actually send email:

1. Host the site somewhere that runs PHP (most shared hosts do).
2. Open `mail/contact.php` and change the placeholder recipient:
   ```php
   $to = "info@example.com"; // 👈 put your real inbox here
   ```
3. That's it — submissions land in your inbox.

If you're on a static host (GitHub Pages, Netlify, Cloudflare Pages), swap the PHP handler for a form service (Formspree, Basin, Netlify Forms) — the front-end validation in `mail/contact.js` will keep working.

## 🗂️ Project structure

```
applytocollege/
├── index.html          # Home
├── about.html          # About / team / why-us
├── service.html        # Services detail
├── pricing.html        # Mentorship plans
├── blog.html           # Blog grid
├── single.html         # Blog article detail
├── contact.html        # Contact + form
├── css/                # Compiled styles (style.css) + minified
├── scss/               # Source SCSS (bootstrap + style.scss)
├── js/main.js          # Nav, back-to-top, counters, carousels
├── lib/                # owlcarousel, waypoints, counterup, easing
├── mail/               # contact form JS + PHP handler
├── img/                # Imagery
└── docs/media/         # README screenshots
```

## 🎨 Customising

- **Brand colour** lives in `css/style.css` as the `--primary` variable (`#FDAC53`, a warm apricot). Change it once, it re-tints the whole site.
- **Copy** is all inline in the `.html` files — edit in place, no compile needed.
- **Styles** can be edited directly in `css/style.css`, or recompiled from `scss/style.scss` if you'd rather work in SCSS.

## 🧾 Attribution

The visual scaffolding started life as the free **DotCom – Creative Agency** template by **[HTML Codex](https://htmlcodex.com)**, distributed under a Creative Commons Attribution 4.0 licence. Per that licence, attribution is preserved in `LICENSE.txt` and in each page footer. All ApplyToCollege branding, copy, structure changes and enhancements are this project's own.

## 📄 License

Template base: CC BY 4.0 (HTML Codex) — see `LICENSE.txt`. Project-specific content and modifications are provided for ApplyToCollege's use.

---

Made with care, caffeine, and a healthy respect for deadlines. Go get that acceptance letter. 🎓
