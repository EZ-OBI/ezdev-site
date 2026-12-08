# EZ.dev website

Single-page site in plain HTML, CSS and JavaScript. No build step, no dependencies.

## Files
- `index.html` – the whole page, meta tags, Open Graph and JSON-LD structured data
- `css/styles.css` – all styles and animations
- `js/main.js` – scroll reveals, scroll-linked ticker and statement, dot-grid canvas, card tilt, filters, contact form
- `robots.txt`, `sitemap.xml`, `site.webmanifest`, `favicon.svg`, `og-image.png` (1200×630 social preview)

## Before launch
1. Replace `https://ezdev.example.com` with your domain in `index.html`, `robots.txt` and `sitemap.xml`.
2. Contact email is set to `ezinwaobiezinwa@gmail.com` (contact links, footer and the form's `data-email`).
3. Add LinkedIn / X links to the JSON-LD `sameAs` list and the contact list if you want them.
4. Update `<lastmod>` in `sitemap.xml` whenever you change the page.

## Adding real projects
Each project slot in `#work` is drawn as a wireframe. For a real one: swap the `.slot-art` SVG
for `<img src="images/name.webp" alt="What the screenshot shows" width="800" height="520" loading="lazy">`,
fill in the title and description, set `data-kind` (prototype / wireframe / client), and update the filter counts.

## Run locally
Open `index.html`, or serve the folder: `npx serve .`

## Deploy
Any static host: Netlify, Vercel, GitHub Pages or Cloudflare Pages. Then submit the sitemap in Google Search Console.
