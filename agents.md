# agents.md — JESIII.github.io

This file documents the website so that coding agents understand what it is, how it looks, and how it's built before touching code.

## What this site is

A personal portfolio / presence site for **John Scales** (GitHub `JESIII`), a backend software engineer from Southern California. It's hosted on GitHub Pages at `https://jesiii.github.io`. The site mixes a professional portfolio with personal hobby pages (Twitch stream, an ETF allocator tool, a game).

## Visual identity / intended look

The whole site is styled as a **returnd terminal / CRT monitor**:

- Dark teal background (`rgb(0, 42, 68)`) with glowing **amber/orange monospace text** (`rgb(255, 170, 34)`).
- Fonts: `Abel` (fallback `monospace`) for body, `Lato` available too. Loaded from Google Fonts.
- CRT effect layered over the page via CSS: slowly drifting horizontal scanlines (`body::after`, rolling-shutter style). Flicker, glitch, edge vignette/bulge, and signal jitter are intentionally not used.
- Terminal-window chrome (a title-bar strip with `john@jesiii: ~/portfolio`) on the landing page.
- Small sound effects via `assets/js/terminal-fx.js`: a mouse click on click and a floppy-disk insertion on page load (falls back to the first interaction when browsers block autoplay).
- Buttons are dark teal with gray borders; links are white/gray with underline.

The vibe is intentionally nostalgic / hacker-terminal. Keep this aesthetic when improving CSS — don't modernize it into a clean light theme.

## Tech stack

- **Bootstrap 4** (vendored locally under `assets/bootstrap/` — `bootstrap.min.css` + `bootstrap.min.js`).
- **jQuery** (`assets/js/vendor/jquery.min.js`) used on the ETF page and lightly elsewhere.
- **Pikaday** datepicker (CDN) — linked but only initialized via `theme.js`; mostly unused now.
- **Smart Forms** (`smart-forms.min.js`) — formspell/BootstrapForms form-to-email handler, configured with a DataSpell-style recipient ID on the contact forms.
- **Ionicons** (`assets/fonts/ionicons.min.css`) for social icons.
- Client-side JS pulls in live data: GitHub repos (public API) and LinkedIn (local JSON export).

## Architecture notes

- **No build step, no framework.** Plain static HTML/CSS/JS. Do not introduce a bundler or framework unless asked.
- **Navbar + footer are duplicated** on every page by hand. The navbar is also loaded dynamically via an include pattern: `<div data-include="/assets/components/navbar.html"></div>`, processed by `assets/js/include-components.js`. That script fetches the partial, injects it, and highlights the active nav link based on the current URL.
  - Because of this, editing the navbar means editing `assets/components/navbar.html` (the source of truth), not each page's copy.
- **Pages share a common head** (fonts, bootstrap, main.css, Navigation-Clean.css) and a common footer block. `main.css` is now linked on all 9 pages (previously only index + projects-grid-cards), so every page carries the CRT/terminal theme. It's loaded before `Navigation-Clean.css`.
- **Per-page `<main>` wrapper classes** drive page-specific styling in `main.css`: `.contact-page`, `.cv-page`, `.twitch-page`, `.game-buddy-page`, `.etf-page` (plus `.landing-page` and `.projects-page`; legacy `.lanidng-page` is also styled). Each page's content sits inside `<main class="page <classname>">`.
- **Home page cards** are split across two `.home-columns` columns (About + Experience on the left; Skills, Education/Languages/Projects, Certifications, GitHub on the right). `linkedin.js` renders each section into any container with `data-li-sections="about,experience,..."`; if none exist it falls back to rendering everything into `#linkedin-render`.

## Pages

| File | Purpose | Notes |
| --- | --- | --- |
| `index.html` | Home / landing | Intro blurb with dynamic age via `getAge()`, LinkedIn sections split into balanced cards (`data-li-sections`), GitHub repos grid (JS-rendered). Loads `main.css` + `home-extras.css`. |
| `projects-grid-cards.html` | Projects gallery | **OUT OF SCOPE for CSS work** — do not modify. Card grid linking to project pages. |
| `contact.html` | Contact form | Smart-Forms contact page. |
| `cv.html` | Resume | Embeds `files/resume.pdf` in an iframe. |
| `twitch.html` | Twitch stream | Two Twitch embeds (video + chat) for channel `zirjohn`. |
| `etf.html` | Fund Allocator | Interactive ETF allocation table using FinnHub API (`assets/js/etf.js`). No navbar include; inline JS. |
| `gamebuddy.html` | Game Buddy project | Image carousel of old screenshots; links to a GitHub repo. |
| `bdmsupport.html` | BadDecisionMaker support | Contact form (note: has 5 duplicate `<link rel="icon">` lines in the head). |
| `DMPrivacyPolicy.html` | Privacy policy | Static text for the BadDecisionMaker app. Contains a **nested** HTML document inside the page body whose own `<style>` forces `Helvetica Neue` — `main.css` links on the outer page but does NOT reach into that nested doc, so its text stays non-terminal-styled unless the nested `<style>` is also updated. |

## Project sub-pages (`projects/`)

- `projects/aswilanga/aswilanga.html` — "Aswilanga Caverns" (a game/demo), styled by `assets/css/aswilanga.css`.
- `projects/langtonsant/` — Langton's Ant cellular automaton demo, styled by `assets/css/langtonsant.css`. Has a nested `js-1/js-1.html` linked from the projects grid.

## CSS files (`assets/css/`)

| File | Applies to | Role |
| --- | --- | --- |
| `main.css` | **Every page** (linked on all 9) | Core theme: background, amber text, CRT effects, cards, navbar, buttons, footer, scrollbars, selection. Also holds per-page styling for contact form, CV iframe, Twitch embeds, Game Buddy carousel, and ETF table via `.contact-page`, `.cv-page`, `.twitch-page`, `.game-buddy-page`, `.etf-page` wrapper classes on each page's `<main>`. |
| `Navigation-Clean.css` | Every page (navbar partial) | Bootstrap navbar styling template (Bootswatch "clean" nav). Mostly dark-theme overrides live in `main.css`. |
| `home-extras.css` | Home + Projects | GitHub/LinkedIn card grid layout, active-nav-link highlight. Uses the same teal theme as `main.css` (`rgba(0, 50, 80, 0.7)`). |
| `aswilanga.css` | aswilanga project page | Game canvas + node/link styling. Has student-assignment header comments. |
| `langtonsant.css` | langtonsant project page | Canvas/body styling. Has student-assignment header comments. |

## Assets (`assets/`) — current layout

```
assets/
  audio/            # synthesized WAV sound effects: mouse-click.wav, floppy-insert.wav
  bootstrap/        # vendored Bootstrap 4 CSS + JS (unchanged)
  components/       # navbar.html (dynamic nav partial)
  css/              # all stylesheets:
                      main.css, Navigation-Clean.css, home-extras.css,
                      aswilanga.css, langtonsant.css, ionicons.min.css
  data/             # linkedin.json (local LinkedIn export for home page)
  fonts/            # ionicons webfont files ONLY (.eot/.svg/.ttf/.woff) — no CSS here now
  img/              # site images (avatar, logos, screenshots, icons)
  js/               # application JS: github.js, linkedin.js, etf.js, theme.js,
                      include-components.js, terminal-fx.js, aswilanga.js,
                      langtonsant.js
  js/vendor/        # third-party libs: jquery.min.js, smart-forms.min.js
```

Notes on the reorg (2026-08-24):
- `assets/fonts/ionicons.min.css` was moved to `assets/css/`. Its `@font-face` src uses relative paths (`../fonts/*.eot`) which still resolve correctly since the font files remain in `assets/fonts/`.
- jQuery and Smart Forms were moved into `assets/js/vendor/` to separate third-party libs from app code. All HTML `<script>` tags updated accordingly.
