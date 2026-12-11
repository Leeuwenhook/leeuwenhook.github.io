# Weiyi Sun’s developer portfolio

The portfolio is available in [English](https://leeuwenhook.github.io/) and [Chinese](https://leeuwenhook.github.io/zh/).

Use Node.js 24 and pnpm 12.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm build
```

The build checks types, generates the static pages and multilingual sitemap, then runs `scripts/check-dist.mjs`. GitHub Actions publishes `dist/` to GitHub Pages on pushes to `main`.

Edit project and profile content in `src/data/`. Keep English and Chinese in sync. After editing Chinese copy, run `pnpm fonts` to refresh the font subset. Run `pnpm og` after building if the homepage share images need updating.
