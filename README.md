# EZ.dev website

Single-page site in plain HTML, CSS and JavaScript. No build step, no dependencies.

## Files
- `index.html` – the whole page, meta tags, Open Graph and JSON-LD structured data
- `css/styles.css` – all styles and animations
- `js/main.js` – scroll reveals, scroll-linked ticker and statement, dot-grid canvas, timed work slider, contact form
- `robots.txt`, `sitemap.xml`, `site.webmanifest`, `favicon.svg`, `og-image.png` (1200×630 social preview)

## Before launch
1. Replace `https://ezdev.example.com` with your domain in `index.html`, `robots.txt` and `sitemap.xml`.
2. Contact email is set to `ez.dev.xy@gmail.com` (contact links, footer and the form's `data-email`).
3. Social links (pinned corners and JSON-LD `sameAs`): LinkedIn bottom left, X @EZdevxy bottom middle, Instagram heis.eziii bottom right.
4. Update `<lastmod>` in `sitemap.xml` whenever you change the page.

## Adding real projects
Selected work is a sliding row (`.slide-track` in `#work`) that advances every 3 seconds and pauses while hovered.
To add a project, copy the first `<li class="slide">` (Okohia Progressive Union) and swap the image
(`images/name.webp`, 800×520), alt text and caption, or replace one of the "Coming soon" wireframe slides.

## Run locally
Open `index.html`, or serve the folder: `npx serve .`

## Deploy
Any static host: Netlify, Vercel, GitHub Pages or Cloudflare Pages. Then submit the sitemap in Google Search Console.
