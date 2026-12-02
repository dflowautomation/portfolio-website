# DFlowAutomation — AI Workflow Automation Portfolio

Official portfolio website for **DFlowAutomation** ([dflowautomation.com](https://dflowautomation.com)), built by Epifanio "Don" Sufrir.

- **Live Site:** https://dflowautomation.com
- **Projects Archive:** https://dflowautomation.com/projects
- **Pricing Packages:** https://landingpage.dflowautomation.com/#pricing
- **Contact:** don@dflowautomation.com · [LinkedIn](https://linkedin.com/in/don-sufrir/)

---

## Tech Stack & Features

- **Zero-build static site:** Pure HTML5, CSS3, and Vanilla JavaScript (`public/`) — no bundler or `node_modules` required.
- **Portfolio & Case Studies:** 10 statically pre-rendered AI automation case studies across `n8n`, `Make.com`, `Zapier`, `GoHighLevel`, and `Vapi` Voice AI, enhanced with `?filter=` query filtering, `#<slug>` modal deep-linking, and a multi-image lightbox.
- **Lead Capture & UX:** Strategy call intake & booking flow, FAQ accordion, direct `mailto:` contact workflow, and a lazy-loaded chat widget.
- **SEO & Performance Setup:**
  - Canonical tags (`https://dflowautomation.com/` and `https://dflowautomation.com/projects`), Open Graph & Twitter Card metadata, and JSON-LD structured data (`WebSite`, `Person`, `ProfessionalService`, `FAQPage`, `CollectionPage`, `BreadcrumbList`).
  - `public/robots.txt`, `public/sitemap.xml`, and a branded `noindex` `public/404.html`.
  - Optimized images, `loading="lazy"` / `decoding="async"`, `defer` scripts, progressive `.reveal` animations, and Cloudflare Pages cache/security headers via `public/_headers`.

---

## Repository Structure

```text
portfolio-website/
├── .firebaserc              # Legacy Firebase project reference (unused on Cloudflare Pages)
├── .gitignore
├── firebase.json            # Legacy Firebase Hosting config (unused on Cloudflare Pages)
├── README.md
└── public/                  # Static web root deployed to Cloudflare Pages
    ├── _headers             # Cloudflare Pages security & Cache-Control headers
    ├── 404.html             # Custom branded 404 error page (noindex, nofollow)
    ├── favicon.ico
    ├── favicon.svg
    ├── index.html           # Main landing page
    ├── projects.html        # Full 10-project case study archive
    ├── robots.txt
    ├── script.js            # Interactive UI, project modal/lightbox, booking & chat logic
    ├── sitemap.xml
    ├── style.css            # Glassmorphism dark theme & responsive layout
    └── images/              # Optimized portfolio screenshots, avatars & og-image.png
```

---

## Local Preview

Because there is no build step, serve the `public/` directory with any static HTTP server:

```powershell
# Option 1: Python
python -m http.server 8000 --directory public

# Option 2: Node.js
npx serve public
```

Then open `http://localhost:8000` (or the port printed by `serve`).

> **Note:** Opening `index.html` directly via `file://` is not recommended because root-relative paths (`/style.css`, `/script.js`, `/projects`, `/images/...`) require an HTTP server.

---

## Deployment (Cloudflare Pages)

This repository deploys directly from GitHub (`main` branch) to **Cloudflare Pages**:

- **Production branch:** `main`
- **Build command:** *(none)*
- **Build output directory:** `public`

### Cache-Busting Reminder
`public/_headers` caches `/*.css` and `/*.js` for 24 hours (`max-age=86400`) and `/images/*` immutably for 1 year (`max-age=31536000, immutable`). Whenever you edit `public/style.css` or `public/script.js`:
1. Increment the `?v=` query parameter (currently `?v=2.6.1`) in `public/index.html`, `public/projects.html`, and `public/404.html`.
2. Commit and push to `main`:
   ```powershell
   git add -A
   git commit -m "chore: update site assets"
   git push
   ```
