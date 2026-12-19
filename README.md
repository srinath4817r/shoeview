# ShoesView — 3D Futuristic Sneaker Studio

An interactive, fully responsive 3D sneaker showcase and storefront built with **React 19**, **TypeScript**, **Tailwind CSS v4**, **Framer Motion**, and a custom **HTML5 Canvas physics engine**.

## Highlights
- **Liquid-Wave `SHOESVIEW` Preloader** — Minimal typographic SVG liquid-fill loading animation transitioning seamlessly into the hero stage.
- **6 Photorealistic 3D VFX Hero Drops** — Auto-advancing showcase (**Stryker**, **Cardinal**, **Obsidian**, **Jackdaw**, **Starling**, **VoltX**) with bespoke 3D energy backdrops, matching metallic LED dual-ring podiums, floating 3D sneakers, live particle embers, and parallax depth.
- **Models Showcase** — Domino Drop headline animation, color-matched overhead spotlights, dark-mode contrast tuning (white/silver Obsidian), and click-to-roll flanking silhouettes.
- **Biomechanical Autonomous Walk** — Smooth 60fps heel-strike → mid-stance → toe-off stride across oversized 3D `WALK IT OFF` lettering with dynamic contact shadows and live pair switching.
- **Architectural Studio Racks** — 5 recessed 3D fluted-wood boutique racks with clean single triangular spotlights colored per silhouette, `Unisex` / `Only Male` / `Only Female` + purpose filter tags, and 4-corner spotlight quick-view modals.
- **Interactive Physics Vault & Portfolio Footer** — Live HTML5 Canvas physics shoe pile, Drop Dispatch newsletter, and designer attribution.
- **Complete 3D Brand & Favicon Suite** — Sculpted 3D sneaker emblem icon, full favicon set (`16×16`, `32×32`, `180×180`, `192×192`, `512×512`), PWA manifest, and Open Graph preview cover.
- **Polish & UX** — Hidden scrollbars, dark/light theme support, image drag protection across the entire app, and zero-error responsive layouts.

## Local Development
```bash
npm install
npm run dev      # Start Vite dev server (http://localhost:5176)
npm run build    # Type-check + production build into dist/
npm run preview  # Preview production build (http://localhost:4176)
npm run icons    # Regenerate 3D icon/favicon suite & OG cover
```

## Deploy to GitHub & Vercel
1. Create an empty repository on GitHub and push:
   ```bash
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
2. Import the repository on [Vercel](https://vercel.com/new) — `vercel.json` is pre-configured with Vite output (`dist/`), SPA rewrites, and immutable asset caching for `/shoes/*`, `/images/*`, and `/assets/*`.

---
Designed & Crafted by **Srinath** · [View Portfolio ↗](https://lyagalasrinath.framer.website/)
