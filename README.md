# Sudarshan Singh — Portfolio

A dark, editorial one-page portfolio for Sudarshan Singh — website developer, product designer,
professional presentation maker, and freelancer.

Built as a single static page: semantic HTML, hand-written CSS, and vanilla JavaScript. No framework,
no build step, no external scripts or font CDNs.

- **Live content:** 5 featured builds and all 13 public GitHub repositories
- **GitHub:** https://github.com/gahtorisudarshansingh
- **Email:** sudarshansinghgahtori05@gmail.com

## Quick start

Open `index.html` directly in a browser, or serve the folder over HTTP:

```bash
cd portfolio
python -m http.server 8000
```

Then visit `http://localhost:8000`.

The page works from the filesystem too. The four WOFF2 fonts are embedded in `styles.css` as data
URIs, so typography is identical over `http://` and `file://` — no font requests to block or fail.

## Structure

```
portfolio/
├── index.html                  # all page content and metadata
├── .nojekyll                   # keeps GitHub Pages from running Jekyll
├── README.md
└── assets/
    ├── favicon.svg
    ├── apple-touch-icon.png
    ├── css/
    │   └── styles.css          # design tokens, layout, responsive rules, embedded fonts
    ├── js/
    │   └── main.js             # menu, scroll state, accordion, filters, copy email
    └── img/
        ├── portrait-cutout.webp    # hero portrait, 1000 × 1120 (primary)
        ├── portrait-cutout.png     # hero portrait fallback
        ├── og-image.jpg            # 1200 × 630 social preview
        ├── tools/                  # 13 transparent tool marks used as hero accents
        └── work/                   # featured screenshots + archive thumbnails
```

## Editing the site

**Content** lives in `index.html`. The page is intentionally hardcoded rather than rendered from
JavaScript, so every section is present for search engines and visitors without JS.

- Section order: Hero → Selected Work → About → Archive → Services → Presentations → Process → Contact
- Archive filters use `data-category="websites"` or `data-category="labs"` on each row.
- Services use one trigger/panel pair per item; the first item opens by default.
- The copy-email button reads its address from `data-copy` on `#copy-email`.

**Design** lives in `assets/css/styles.css`. Tokens at the top of the file control the warm-black,
cream, and amber palette, type scale, spacing, and motion. The page is dark-first; the Archive and
Presentations sections intentionally invert to warm paper.

**Behaviour** lives in `assets/js/main.js`. Everything is progressive enhancement:

- sticky header state and reading progress
- scroll-spy navigation
- mobile menu with focus trapping, `Escape` to close, and focus restoration
- reveal-on-scroll (disabled under `prefers-reduced-motion`)
- services accordion with arrow-key support and `inert` closed panels
- archive filters with `aria-pressed` and a live result count
- copy-email with a clipboard fallback
- floating hero tool marks: staggered drift plus a subtle pointer parallax on fine pointers

## Projects

All 13 public repositories are listed in the Archive with direct links. Featured cards use recent
screenshots of the live sites. Each archive row carries either Live, Code, or both — no placeholder
links, no invented projects.

To add or replace a project, duplicate an `<li class="archive-row">` block and update the title,
category, thumbnail (or monogram tile), and links. If it is a featured project, add a `<article
class="case">` block in the Work section using the same structure.

## Fonts and images

Typography: **Archivo** (display), **Manrope** (body), **Instrument Serif** (italic accents). All
three are licensed under the SIL Open Font License and are embedded directly in the stylesheet, so
there is nothing to fetch at runtime.

The hero portrait and the 13 tool marks were supplied by Sudarshan. The marks were cleaned of their
flat backgrounds and exported as transparent PNGs; Flow AI is recoloured cream so it stays legible on
the dark hero. They are decorative and sit behind the portrait, hidden below 900 px where they would
crowd the composition. Featured screenshots are captures of his own live projects. The social preview
is generated at 1200 × 630 from the same visual system.

## Deploy

The folder is ready for any static host.

**GitHub Pages:** push the contents of `portfolio/` to a repository, then enable Pages for the
branch/folder. `.nojekyll` is included.

**Netlify / Vercel / Cloudflare Pages:** drag in the folder or point the project at it. No build
command and no output directory transform are needed.

After the final domain is known, replace the relative `og:image` and `twitter:image` values in
`index.html` with absolute URLs (social scrapers do not resolve relative paths). Adding a canonical
URL at the same time is recommended.

## Accessibility and performance notes

- Skip link, semantic landmarks, one `h1`, labelled sections, and a logical heading order
- Visible keyboard focus; mobile menu traps focus and restores it on close
- Accordion panels are `inert` when closed; triggers expose `aria-expanded`
- Filters expose `aria-pressed`; the result count is announced with `aria-live`
- Decorative type and images are hidden from assistive technology; meaningful images have alt text
- The hero tool marks are `aria-hidden` decoration with empty alt text
- `prefers-reduced-motion` disables reveals, marquee, floating marks, and smooth scrolling
- Responsive from 320 px upward with no page-level horizontal scroll
- Self-contained CSS/fonts; lazy-loaded below-the-fold images; WebP screenshots

The design deliberately avoids invented testimonials, client names, metrics, awards, or employment
history. Everything shown is either public work or a description of the services offered.
