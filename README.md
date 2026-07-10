# Carys Does Hair

One-page site for Carys, hair extension specialist in Plainfield / Joliet, Illinois. Booking happens through Instagram DM (@caryskdoeshair) — the site is the portfolio and price menu.

Static HTML/CSS/JS, no build step. **Live at [carys-does-hair.vercel.app](https://carys-does-hair.vercel.app)** — every push to `main` auto-deploys via Vercel.

## Run locally

Any static server works, for example:

```
npx serve .
```

## Adding photos

Drop image files into `images/` using these exact names (`.jpg`, `.jpeg`, `.png`, or `.webp` all work). Any slot without a file keeps its striped placeholder, so the site never looks broken while photos are missing.

| File name | Where it shows up |
|---|---|
| `hero-before` | Hero slider, left (before) side |
| `hero-after` | Hero slider, right (after) side |
| `work-01` … `work-08` | The Work gallery grid (tap to open lightbox) |
| `portrait` | Meet Carys — main portrait |
| `studio` | Meet Carys — overlapping studio square |
| `ig-01` … `ig-06` | Recent Work Instagram strip |

Hero and gallery shots look best as portrait-orientation photos (gallery tiles are 4:5).

## Origin

Built from a Claude Design (claude.ai/design) handoff bundle, translated from the prototype to production static files.
