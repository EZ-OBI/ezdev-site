# EZ.dev website

Dark, bold multi-page site in plain HTML, CSS and JavaScript. No build step, no dependencies.

## Pages
- `index.html` – main page: "Your brand, built for the web.", one line of text, big links to the other pages
- `web-design.html` – "Market your business smart / Websites that win customers", services, call to action
- `work.html` – selected work (Okohia Progressive Union plus "Coming soon" slots)
- `contact.html` – enquiry form (opens the visitor's email app, addressed to ez.dev.xy@gmail.com), email and socials

## Shared files
- `css/site.css` – all styles: colours (lime accent `--accent`), nav bar, headings, pages, footer
- `js/site.js` – scroll reveals, footer year, contact form
- `robots.txt`, `sitemap.xml` (all four pages), `site.webmanifest`, `favicon.svg`, `og-image.png`

## Before launch
1. Replace `https://ezdev.example.com` with your domain in every page, `robots.txt` and `sitemap.xml`.
2. Update `<lastmod>` in `sitemap.xml` whenever you change a page.

## Adding a project
Selected work appears on `index.html` and `work.html` as a numbered list of websites
(`<ol class="sites">`). To add one, copy a `<li class="site">` and change:
- the link (`href`), which goes to the live site in a new tab
- the number (`site-num`), name, type and address-bar text
- the picture: a full-page screenshot taken at 1440px wide and saved as
  `images/sites/name.webp`, about 1000px wide. Set `width` and `height` to its real size.

Pointing at a preview scrolls it down the whole page. On phones, it scrolls by itself when it
comes into view. Each preview takes 7 seconds to reach the bottom; to change that for one site, add
`style="--dur:10s"` to its `<li>`. You can also replace one of the "Coming soon" items in `work.html`.

## Web design page pictures
Under "What I build", the computer shows `images/sites/temi-ojo-portfolio.webp` and the phone shows
`images/sites/okohia-progressive-union-phone.webp` (a 390px-wide capture, saved 400px wide). To show another
site, swap the `src`, `width` and `height` in `web-design.html`. The wireframe animation is drawn in code
(SVG + CSS, the `.wf` styles), and so is the web app dashboard (the `.dash` / `db-` styles). On devices set to
reduce motion, both show their finished state, still.

## Run locally
Open `index.html`, or serve the folder: `npx serve .`
