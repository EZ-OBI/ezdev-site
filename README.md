# EZ.dev website

Single-page site in plain HTML, CSS and JavaScript. No build step, no dependencies.

## Files
- `index.html` – the whole page, meta tags, Open Graph and JSON-LD structured data
- `css/styles.css` – all styles and animations
- `js/main.js` – scroll reveals, scroll-linked ticker and statement, dot-grid canvas, floating work tiles, contact form
- `robots.txt`, `sitemap.xml`, `site.webmanifest`, `favicon.svg`, `og-image.png` (1200×630 social preview)

## Before launch
1. Replace `https://ezdev.example.com` with your domain in `index.html`, `robots.txt` and `sitemap.xml`.
2. Contact email is set to `ez.dev.xy@gmail.com` (contact links, footer and the form's `data-email`).
3. Social links (pinned corners and JSON-LD `sameAs`): LinkedIn bottom left, X @EZdevxy bottom middle, Instagram heis.eziii bottom right.
4. Update `<lastmod>` in `sitemap.xml` whenever you change the page.

## Adding real projects
Selected work is a set of floating tiles (`.float-grid` in `#work`). To add one, copy the first `<li class="float">`
(Okohia Progressive Union), swap the image (`images/name.webp`, 800×520), link, alt text and caption.
Each tile's `style` sets its place: `--c` grid column start (of 12), `--s` span, `--t` top offset, `--depth` drift strength.
Replace a "Coming soon" wireframe tile rather than adding, to keep the scatter balanced.

## Run locally
Open `index.html`, or serve the folder: `npx serve .`

## Deploy
Any static host: Netlify, Vercel, GitHub Pages or Cloudflare Pages. Then submit the sitemap in Google Search Console.
