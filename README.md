# EZ.dev website

Dark, bold multi-page site in plain HTML, CSS and JavaScript. No build step, no dependencies.

## Pages
- `index.html` – main page: a headline that changes every 3.6 seconds ("Your brand, built for the web.", "Personalised
  designs for you." and more; edit the `<span class="say">` blocks to change them), selected work, a three-question
  project quiz that opens the contact form with the answers picked, and big links to the other pages
- `brand.html` – brand websites: "Your brand, online", what you get (identity, story, proof, reach), brands put online; "Your brand" on the main page links here
- `web-design.html` – "Market your business smart / Websites that win customers", services, call to action
- `work.html` – selected work (Temi Ojo, Okohia Progressive Union, plus "Coming soon" slots)
- `contact.html` – enquiry form (opens the visitor's email app, addressed to ez.dev.xy@gmail.com), email and socials.
  Links like `contact.html?type=brand&when=month&budget=mid` pre-pick the form's options
  (type: `brand`, `web`, `prototype`, `app`, `other`; when: `asap`, `month`, `later`, `open`; budget: `small`, `mid`, `large`, `unsure`)

Text links (`class="tl"`) inside sentences lead between pages, and every footer lists all pages.

## Shared files
- `css/site.css` – all styles: colours (lime accent `--accent`), nav bar, headings, pages, footer
- `js/site.js` – scroll reveals, footer year, page bounce, the changing headline, custom cursor, magnetic buttons,
  scroll-linked headings, the project quiz and the contact form

## Motion
Kept calm on purpose. With a mouse, a lime dot and ring replace the pointer (an "Open" circle over website previews)
and buttons lean a few pixels towards it. Big headings slide gently sideways as you scroll. Pages fade into each
other in browsers that support cross-page view transitions (Chrome, Edge, Safari); others just change page.
On devices set to reduce motion, all of this is switched off and the headline stays on its first phrase.
- `robots.txt`, `sitemap.xml` (all four pages), `site.webmanifest`, `favicon.svg`, `og-image.png`

## Before launch
1. Replace `https://ezdev.example.com` with your domain in every page, `robots.txt` and `sitemap.xml`.
2. Update `<lastmod>` in `sitemap.xml` whenever you change a page.

## Adding a project
Selected work appears on `index.html` and `work.html` as a grid of website previews
(`<ol class="sites">`). To add one, copy a `<li class="site">` and change:
- the link (`href`), which goes to the live site in a new tab
- the address-bar text and the link's `aria-label` (the site's name, read out by screen readers)
- the picture: a full-page screenshot taken at 1440px wide and saved as
  `images/sites/name.webp`, about 1000px wide. Set `width` and `height` to its real size.

Pointing at a preview scrolls it down the whole page. On phones, it scrolls by itself when it
comes into view. Each preview takes 2.6 seconds to reach the bottom; to change that for one site, add
`style="--dur:10s"` to its `<li>`. You can also replace one of the "Coming soon" items in `work.html`.

## Web design page pictures
Under "What I build", the computer shows `images/sites/temi-ojo-portfolio.webp` and the phone shows
`images/sites/okohia-progressive-union-phone.webp` (a 390px-wide capture, saved 400px wide). To show another
site, swap the `src`, `width` and `height` in `web-design.html`. The wireframe animation is drawn in code
(SVG + CSS, the `.wf` styles), and so is the web app dashboard (the `.dash` / `db-` styles). On devices set to
reduce motion, both show their finished state, still.

## Run locally
Open `index.html`, or serve the folder: `npx serve .`
