# Levi's World

Source for the static site served at [levi69.org](https://levi69.org) via GitHub Pages.

## Structure

- `index.html` – home page
- `dekel/` – Dekel page and card images
- `events/` – events page
- `snarl/` – snarl page

- `shadow-clash/` – Shadow Clash, imported from ZeroVectorLabs/shadow-clash (7955c0d)
- `splash-safari/` – Splash Safari, imported from ZeroVectorLabs/floe-fling (03c6f56)

- `afula-kombat/` – Afula Kombat, local arcade fighter

All games are self-contained copies. To update one, sync its runtime assets and preserve the site icon, help menu link and card artwork.

## Deployment

Pushes to `main` are published automatically by GitHub Pages; the custom domain is set in `CNAME`.
