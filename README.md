# Awadhi Zone — Interactive 3D Portfolio 🌍🚗

An interactive, game-like portfolio for **Awadhi Sadi Shemliwa** — MSc Data Science student at City St George's, University of London, DataCamp-certified Associate Data Scientist and full-stack developer (React · Python · Django · FastAPI), from Tanzania.

The site is split into three pages:

| URL | What it is |
|---|---|
| `/` | **The portfolio.** A polished, fully-animated scrolling site — about, services, experience, stack, work, clients, pricing, contact. This is where visitors land. |
| `/simulator` | **The simulator.** A cinematic: boot → a 3D globe you can spin → an airplane landing at Julius Nyerere International → *“Now entering the Awadhi Zone”*. Its CTA drops you into the game. |
| `/game` | **The game.** Drive a car down a stylised 2.5D Dar es Salaam street and enter buildings to explore zones. The gate at the end returns you to `/`. |

## The journey

1. **Portfolio** (`/`) — the landing page. Two ways into the interactive side: a
   **Simulator** and a **Game** pill in the nav, plus a **Simulator & game** CTA in the hero.
2. **Boot** — cinematic loader.
3. **Globe** — a dark blue 3D earth (Three.js WebGPU) with a live dashboard (name, projects,
   repos, certs, experience). A bright, bouncy beacon glows over Dar es Salaam — click it.
4. **Flight** — an airplane makes its final approach and lands.
5. **Splash** — *“Now entering the Awadhi Zone. Buckle your seatbelts.”*
6. **World** (`/game`) — drive down a 2.5D Dar es Salaam street (3D building faces, wet-road
   neon reflections, volumetric lamp light, parallax depth). Move by **clicking the road** (the
   car drives there), clicking a building, the on-screen pad, or `← → / A D`. Press **Enter**
   at a building to explore a zone:
   - 🏗️ Project Plaza · 🎨 Design Studio · 🎮 Arcade · ⚽ The Stadium
   - 📸 The Feed · 🏆 Hall of Fame · 🎓 The Academy · 💼 Hire Desk · 📡 Control Tower
7. **The Gate** — once **all 9 stops are explored**, the glowing gate at the end of the street
   unlocks. Drive out… and you're back on the portfolio at `/`.

## Theming

`/` ships **light and dark themes**. The default follows the visitor's browser/OS
(`prefers-color-scheme`) and keeps following it live; the sun/moon/monitor toggle in the nav
cycles **system → light → dark** and persists the choice in `localStorage` under
`awadhi-theme`. An inline script in `index.html` stamps the theme class on `<html>` before
first paint, so there's no flash of the wrong palette.

`/simulator` and `/game` are night scenes and are pinned to the dark palette regardless
(`useForceTheme` in `src/lib/theme.ts`), restoring the visitor's own theme on the way out.

Everything is driven by CSS custom properties in `src/index.css` — the shadcn token set plus
themed surface tokens (`--glass-*`, `--bento-*`, `--chip-*`, `--aurora-*`, …) that the
component classes consume, so both palettes stay in sync from one place.

## Tech stack (all free / open-source)

- **React 18 + TypeScript + Vite**
- **Three.js** — the hero globe runs on the **WebGPU renderer + TSL node materials** as a
  standalone vanilla scene (`src/components/globe/earth-globe.ts`), falling back to the WebGL2
  backend automatically on browsers without WebGPU. The later scenes use
  **@react-three/fiber** + **@react-three/drei**.
- **Framer Motion** + **GSAP** (animation)
- **Tailwind CSS** (styling, `darkMode: 'class'` with a full light + dark token set)
- **React Router** (the three pages)
- **Zustand** (simulator/game state)
- **lucide-react** (icons)
- **Web Audio API** synthesized SFX (zero audio assets)
- Earth textures bundled locally in `public/textures/` as WebP (day, night, and a packed
  bump/roughness/clouds map), adapted from the three.js examples — imagery by
  [Solar System Scope](https://www.solarsystemscope.com/textures/), licensed
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- All raster assets are WebP; project screenshots live in `public/projects/`

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build → dist/
npm run preview  # preview the build
```

### Handy deep-links (dev/testing)

- `/` — the portfolio (add `?to=work|stack|clients|life|hire` to land on a section)
- `/simulator` — the full cinematic from the top
  (add `?scene=globe|flight|splash` to jump straight to a step)
- `/game` — the drivable world (add `?zone=projects` to open a zone)

Old `?scene=` links on `/` still work — they redirect to the matching route.

> **Deploying:** these are real routes, so the host must rewrite unknown paths to
> `index.html`. `public/_redirects` (Netlify) and `vercel.json` (Vercel) are both committed.

## SEO

The app is client-rendered, so every route would otherwise ship the landing
page's `<head>`. `plugins/seo.ts` fixes that at build time: it takes the built
`dist/index.html` and writes one document per route with its own title,
description, canonical and JSON-LD, then emits `sitemap.xml` and `robots.txt`.

- **`src/lib/seo.ts`** — the single source of truth. `ROUTES` holds the copy per
  route; `jsonLdFor()` builds the schema.org `@graph` (Person, WebSite,
  ProfilePage/WebPage, ItemList of projects, OfferCatalog of services,
  WebApplication, BreadcrumbList) straight from `src/data/profile.ts`, so the
  structured data can never drift from what the page says. Imported by both the
  app and `vite.config.ts`.
- **`src/lib/useSeo.ts`** — re-applies those tags on client-side navigation, and
  keeps the canonical on the clean path so the `?to=` / `?scene=` / `?zone=`
  deep links don't split ranking signal.
- **`index.html`** — the block between `<!-- seo:start -->` and `<!-- seo:end -->`
  is generated. Edit `ROUTES` in `src/lib/seo.ts`, not the HTML.
- **`scripts/og/make-og.py`** — regenerates `public/og-image.png` (1200×630) and
  the PWA/Apple icons from the signature wordmark. Needs Pillow; run it only
  when the brand assets change.

The origin is written down once, in `profile.contacts.website`. Change it there
and the canonicals, OG URLs, sitemap and robots.txt all follow.

**Do not delete `public/googlecd7be37b7842140b.html`.** It is Google Search
Console's ownership token for the site — Google re-checks it periodically, and
removing it un-verifies the property. `src/lib/seo.ts` also carries
`GOOGLE_SITE_VERIFICATION` / `BING_SITE_VERIFICATION` constants for the meta-tag
method; either approach works, and an empty constant emits nothing.

## The CV

`public/Awadhi-Shemliwa-CV.pdf` is the hand-made CV (the one in the repo root
as `Awadhi_Shemliwa_CV_Data.pdf`). To update it, export the new PDF and replace
that file, keeping the filename: it is in `sitemap.xml` and linked from the hero,
nav and contact section. (The old generator script was retired.)

## Projects & LinkedIn feed

The data-science projects come from the GitHub repos `FINANCE`, `F1`, `FOOTBALL`
and `AIRLINES` (list in `scripts/sync-feed.mjs`). Every project folder with a
`README.md` becomes a card: title and summary from the repo README table, the
film from `video/*.mp4`, thumbnail from `video/poster.jpg` or the first figure,
the walkthrough/notebook links, and the LinkedIn text from `LinkedIn_post.md`.

- `src/data/feed.json` is the committed snapshot — the page renders it instantly.
- `.github/workflows/sync-feed.yml` refreshes it daily (and on demand via *Run
  workflow*); a changed file triggers a redeploy.
- In the browser, `src/lib/feed.ts` also checks the repos once every 6h and adds a
  "New" card for any folder newer than the snapshot.
- Run it locally: `node scripts/sync-feed.mjs`.
- LinkedIn has no free feed for personal posts, so to point a card at its exact
  post, add the URL to `src/data/linkedin.ts`; otherwise it links to your activity page.

## Photo & screenshots

- Profile photo: save it as `public/me.webp` (square, ~600px). Until then an "AS" monogram shows.
- Site screenshots: `public/projects/*.webp`, captured at the top of each live site.

## Customize

Almost everything lives in **`src/data/`**:

- `profile.ts` — name, contacts, stats, skills, projects, the four analysis
  lenses, achievements, education, certifications, services/pricing, passions.
- `zones.ts` — the buildings along the street (label, position, color, icon).

The Repositories stat is not hardcoded — `src/lib/github.ts` reads the live
public-repo count from the GitHub API (cached 12h) and falls back to
`profile.stats.repos` when the network or the rate limit says no.

Drop a new headshot/logo into `public/`, update the CV at `public/Awadhi-Shemliwa-CV.pdf`, and you're set.

---

Built with ❤️ in Dar es Salaam. 🇹🇿
