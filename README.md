# Portfolio of Martim Lima

A 1990s gaming PC in the browser. It holds the CV, a shelf of project discs and a public view of the homelab.

The site is plain HTML, CSS and JavaScript. It has no framework, no build step, no tracker and no third-party request. It works with a keyboard and a screen reader. It follows reduced-motion and contrast settings. It shows a readable page without JavaScript. English and Portuguese are built in.

## Files

| Path | Content |
|---|---|
| `index.html` | All content in English and Portuguese |
| `assets/css/site.css` | Styles. Colours, bevels and focus are tokens. |
| `assets/js/site.js` | The window manager, Start menu, tabs, settings and boot screen |
| `assets/js/icons.js` | Pixel icons, drawn for this site |
| `assets/fonts/` | Pixelify Sans, VT323 and Atkinson Hyperlegible (SIL Open Font License) |
| `assets/Martim_Lima_CV_2026-11-30.pdf` | The public CV (no phone number, no e-mail address) |
| `homelab/homelab-map.html` | The public homelab map (no addresses, accounts or secret names) |
| `tools/` | Tests and publish scripts. These are not part of the site. |

## URL options

`?lang=pt` (language), `?crt=1` (CRT effect), `?hc=1` (high contrast), `?noboot=1` (skip the start-up screen), and `#resume`, `#discs`, `#homelab`, `#contact`, `#readme`, `#settings` (open a window).

## Checks

Run these before each commit.

1. `bash tools/lint.sh` checks syntax, icon grids, HTML structure and CSS sanity.
2. `node tools/e2e.mjs` drives a headless browser. It checks keyboard use, tabs, the Start menu, windows, languages, reduced motion, no-JavaScript, the phone layout, tap sizes, colour contrast and that no request leaves the site.
3. The pre-commit hook runs a secret scan and the privacy gate. It refuses a commit that holds a phone number, an e-mail address, an IP address, a secret or an identity document.

## Masked e-mail address

The Contact window shows an e-mail button only when an alias is set. Put the part before the at-sign in `data-u` and the domain in `data-d` on the button `#mail-reveal` in `index.html`. Use an alias, never the real address.

## Publish

Publish the files in this folder as they are to a static host. Do not publish `tools/`. See `tools/publish.sh`.
