# GVP2027

Official site for **GVP2027**, an Argentine online radio: a single landing page with the
live broadcast embedded from X, the YouTube channel playlist, a tropical 3D diorama, a
marquee of rotating phrases, and full SEO metadata.

Live at <https://gvp2027.dev.ar>.

## Stack

| Layer | Choice |
| --- | --- |
| Framework | TanStack Start + TanStack Router (file-based routing) |
| UI | React 19, TypeScript, Tailwind CSS v4 (tokens in `src/styles.css`) |
| 3D | three.js via `@react-three/fiber` and `@react-three/drei` |
| Build | Vite 8 + Nitro (preset chosen per platform) |
| Tests | Vitest + Testing Library (jsdom) |

## Requirements

- Node.js 22+
- pnpm 10 (pinned through `packageManager` in `package.json`; Vercel installs with
  `pnpm install --frozen-lockfile`, so `pnpm-lock.yaml` must stay in sync with `package.json`)

## Scripts

| Script | What it does |
| --- | --- |
| `pnpm dev` | Dev server on <http://localhost:8080> |
| `pnpm build` | Production build (Nitro output in `.output/`) |
| `pnpm build:dev` | Build in development mode |
| `pnpm preview` | Preview the production build |
| `pnpm lint` | ESLint |
| `pnpm format` | Prettier write |
| `pnpm test` | Vitest run (single pass) |
| `pnpm test:watch` | Vitest watch |

## Project layout

```
src/
  routes/
    __root.tsx        App shell: <html lang="es">, HeadContent, query client, error/404 pages
    index.tsx         The only page: hero, X broadcast, YouTube playlist, schedule cards, marquee
  components/
    Scenes.tsx        three.js tropical diorama (PalmScene)
    ui/               shadcn-style primitives
  lib/
    seo.ts            Site URL, titles, descriptions, OG image and JSON-LD (single source of truth)
  data/frases.md.txt  Marquee phrases (one per line, `#` comments ignored)
  hooks/              Shared hooks
  test/               Vitest suites + setup
public/
  robots.txt            Crawl rules + Sitemap/Host
  sitemap.xml           Single-URL sitemap for the home page
  og-image.png          1200x630 Open Graph / Twitter card image
  apple-touch-icon.png  180x180 touch icon (island artwork)
  favicon.svg / favicon.ico / favicon-16x16.png / favicon-32x32.png  island artwork favicons
  fonts/                self-hosted brand fonts (woff2), preloaded in __root.tsx
```

## How it works

- **Routing** is file-based: every `.tsx` in `src/routes/` is a route; `__root.tsx` is the
  only root layout and must keep `<Outlet />`. `routeTree.gen.ts` is generated — never edit
  it by hand.
- **3D scene**: `src/components/Scenes.tsx` is loaded with `React.lazy` inside `<ClientOnly>`
  because three.js is browser-only. The diorama is independent of turntable/audio state; its
  first rendered frame marks its wrapper with `data-scene-ready` for browser verification.
- **Radio stream**: the live player embeds `https://studio.x.com/embed/broadcast/<id>`
  (`X_BROADCAST_ID` in `src/routes/index.tsx`). The "Emisiones anteriores" list loads
  `/api/radio`, a same-origin server route that proxies `https://gvprecords.com.ar/api/radio`
  (the upstream API has no CORS headers); picking a replay swaps the iframe broadcast id.
  The X widgets script is injected once and reused.
- **Marquee copy**: add lines to `src/data/frases.md.txt`; numbering prefixes are stripped and
  `#` lines are ignored.

## SEO

All metadata lives in `src/lib/seo.ts` and is wired in the `head()` of `__root.tsx`
(site-wide defaults) and `index.tsx` (page tags, canonical, JSON-LD):

- Title, description, `robots`, `theme-color`, `og:*` and `twitter:*` tags
- Canonical URL, Open Graph image (`public/og-image.png`), JSON-LD `@graph` with `WebSite`
  and `RadioStation`
- `public/robots.txt` with `Sitemap` + `Host`, and `public/sitemap.xml`

If the domain ever changes, update `SITE_URL` in `src/lib/seo.ts`, the `<loc>` in
`public/sitemap.xml`, and the `Sitemap`/`Host` lines in `public/robots.txt`, then regenerate
`og-image.png` references if the asset changes.

## Deployment

Production is Vercel project `gvp2027-1`, connected to the GitHub repository `fitoji/gvp2027`
(branch `main`). **Vercel builds from Git**, not from the local working tree: changes must be
committed and pushed to reach production.

- `vite.config.ts` uses the Nitro `vercel` preset, so every build produces Vercel output in
  `.vercel/output/`.
- The local repo is linked to `gvp2027-1` through `.vercel/project.json` (gitignored), so
  `vercel --prod` targets the right project.

### Custom domain

`gvp2027.dev.ar` is registered through dev.ar, which only allows **one DNS record** per
subdomain and does not delegate the zone:

- The record is a **CNAME** from `gvp2027` to Vercel's per-domain target
  (`<hash>.vercel-dns-017.com`; Vercel shows the current value under Settings → Domains).
- Ownership is verified with the `_vercel` **TXT** record (`vc-domain-verify=...`) published
  by dev.ar for 24 hours; there is no zone delegation.

## Testing

```sh
pnpm test
```

Suites live in `src/test/` and render through the public interface with Testing Library.
Keep assertions on observable behavior (rendered markup, attributes, links).

## Conventions

- Never commit a `package.json` change without the matching `pnpm-lock.yaml`; Vercel fails
  the install with `ERR_PNPM_OUTDATED_LOCKFILE` otherwise.
- Keep `packageManager` in `package.json` so CI and Vercel use the same pnpm major.
- Scenes that touch WebGL or other browser-only APIs must stay lazily loaded under `<ClientOnly>`.
- SEO strings belong in `src/lib/seo.ts`, not duplicated across routes.
