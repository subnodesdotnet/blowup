# Feature Index

> Central tracking for all BlowUp features.

## Status Legend
- **Deployed** — Live and working in code
- **Planned** — Spec written, ready to build
- **In Progress** — Currently being built

## Features

| ID | Feature | Status | Spec |
|----|---------|--------|------|
| BLOWUP-1 | Image upload & canvas preview | Deployed | [Spec](BLOWUP-1-image-upload.md) |
| BLOWUP-2 | Filter engine (6 filters + invert) | Deployed | [Spec](BLOWUP-2-filter-engine.md) |
| BLOWUP-3 | Resize & tile configuration | Deployed | [Spec](BLOWUP-3-size-tile-config.md) |
| BLOWUP-4 | PDF export with cut markers + native vector paths | Deployed | [Spec](BLOWUP-4-pdf-export.md) |
| BLOWUP-5 | Vector mode toggle (Filled / Outline) | Deployed | [Spec](BLOWUP-5-vector-mode-toggle.md) |
| BLOWUP-6 | Analytics tracking + Light/Dark/Pastel theme modes | Deployed | — |
| BLOWUP-7 | Footer with Imprint, Terms of Use, Privacy Policy | Deployed | — |
| BLOWUP-8 | Bloat cleanup: dead code, duplicated geometry, wasted allocation | In Review | [Spec](BLOWUP-8-bloat-cleanup.md) |
| BLOWUP-9 | Desktop app (Mac, Windows, Linux) via Tauri | In Review | [Spec](BLOWUP-9-desktop-app.md) |
| BLOWUP-10 | SEO basics (meta, robots, sitemap, share image) | In Review | [Spec](BLOWUP-10-seo-basics.md) |

## Next Available ID: BLOWUP-11

## QA — 2026-09-18

BLOWUP-6 and BLOWUP-7 were marked Deployed but **were not on the live site**. The running
image dated from 2026-03-19 while the source implementing them dated from 2026-05-24, so
the deploy had simply never been run. Verified against the old image
(`blowup:rollback-20260918`): its bundle contained none of "Imprint", "Terms of Use",
"Privacy" or "Pastel".

Redeployed 2026-09-18. All four are now present in the live bundle at
`blowup.subnodes.net`, site returns 200. Rollback image kept as
`blowup:rollback-20260918`.

**Lesson:** "Deployed" in this table has meant "written" more than once. Check the live
site, not the spec, before marking a feature done.
