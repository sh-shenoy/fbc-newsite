# Flameback new site (demo)

Static site, no build step. Open `index.html` or serve the folder.

- **Home**: hero, how we invest, Talk to us.
- **Doors** (`#doors`): two questions (India map / globe, then ₹ / $) lead to the right product page.
- **Product pages**: `advisory/`, `pms/`, `global/`, `qx/` (ported from the paper site), `usa/` (new). Each will move to its own subdomain later.
- **Menu**: Who we are (Investment philosophy, Strategy R&D, People), Ways to invest, Footnotes (empty for now), Tools (the 20 newsite calculators + Find your fit, under `tools/`), Log in (client portal), Talk to us (the contact section on the home page, merged with Contact).
- **Get started** (`get-started/`): talk to an adviser (primary, recommended) or do it yourself: who is investing, contact details, 5 risk questions, KYC (PAN, DOB 18+, name, address), indicative risk profile and next steps. Steps and questions follow the app in `sh-shenoy/flameback-site`. Prototype only: answers stay in the browser tab, nothing is sent or saved. `?product=pms` etc. pre-selects a product. Files: `assets/onboard.css`, `assets/onboard.js` (no `site.js` on this page: its preview guard blocks form buttons).
- Shared paper styles and script: `assets/site.css`, `assets/site.js` (from the paper site); home and doors: `assets/home.css`, `assets/doors.js`; button links: `assets/config.js`.
- Live: https://sh-shenoy.github.io/fbc-newsite/ (GitHub Pages from `main`).

| Based in | Invest in | Shows |
|---|---|---|
| India | India | Advisory (min ₹10L) · PMS (min ₹50L) · QX India (min ₹1Cr) |
| Outside India | India | Same as India → India |
| India | US | Global investing: IBKR via LRS → global.flameback.com |
| Outside India | US | Flameback USA: IBKR → flamebackusa.com |

Product text, minimums and links: `PRODUCTS` and `DOORS` at the top of `assets/site.js`.
The last choice is remembered in the browser (localStorage `fb-door`).

Design language: the paper site (`newsite.flameback.com/claudepaper`): paper texture, navy `#1B2A4A`,
brick `#A83F32`, Archivo headings, Inter body, EB Garamond lead text, Caveat handwritten notes.
SMA is left out for now.

Door icons: `assets/img/india.svg` is traced from @svg-maps/india (CC BY 4.0), which follows India's official boundary; `assets/img/globe.svg` is Natural Earth land (via world-atlas) in an orthographic view, drawn in the same ink style as the newsite globe. Hero, globe and sketches on the home page are newsite's own.

After changing a file in `assets/`, bump the `?v=` number on its links (all `index.html` files) so browsers load the new copy.
