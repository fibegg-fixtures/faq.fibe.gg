# faq.fibe.gg

A tiny, static single-page FAQ for Fibe — header / footer with an
extend-collapse accordion of common questions. Part of the
why / whats / where / when family, sharing its "Phoenix Terminal" palette and
type system.

## How it works

The page is **generated** from two sources of truth:

| Source                | Role                                            |
| --------------------- | ----------------------------------------------- |
| `template.html`       | Structure only — text-less `[data-i18n]` markers |
| `assets/i18n.json`    | All copy, per locale (`en`, `uk`)                |

`scripts/build-locales.mjs` fills the template per locale and writes:

- `index.html` — default locale (`en`), at the root
- `uk/index.html` — Ukrainian

The accordion items are also generated from `faq.items[]` in `i18n.json`
(question + answer pairs), and a per-locale **FAQPage** JSON-LD block is
injected for rich results.

## Develop

```bash
npm install
npm run dev      # http://localhost:5183  (uk: /uk/)
```

`npm run dev` serves the folder, rebuilds on changes to `template.html` /
`assets/i18n.json`, and **hot-reloads** the browser on any edit to the
template, copy, CSS, or JS (via an SSE channel; it no-ops in production).

## Add or edit a question

Edit `assets/i18n.json` → `<locale>.faq.items`. Each item is:

```json
{ "q": "Your question?", "a": "<p>HTML answer with <a href=\"…\">links</a>.</p>" }
```

Add it to **every** locale, then `npm run build:locales` (the dev server does
this automatically).

## Build for production

```bash
npm run build:locales
```

Commit the generated `index.html` + `uk/index.html`. GitHub Actions
(`.github/workflows/deploy.yml`) also rebuilds and publishes to GitHub Pages on
push to `main`.
