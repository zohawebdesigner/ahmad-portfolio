# M. AHMAD — THE TYPE MACHINE

Portfolio for **M. Ahmad**, web designer & developer (React · Next.js · WordPress · AI chatbots).
It's built in an experimental-brutalist style as one continuous typographic scroll experience.

**Stack:** HTML · CSS · vanilla JS (ES modules) · GSAP 3.15 (ScrollTrigger, SplitText, Flip) · Lenis · Three.js
All libraries and fonts are self-hosted in `assets/`, so there is no CDN dependency.

## Run locally

It's a static site. Serve the folder over HTTP, because ES modules don't load from `file://`:

```bash
npx serve .
```

## The sequence

| # | Section | What happens |
|---|---------|--------------|
| 00 | Preloader | Characters fly in from four edges, form **FORM**, compress, explode, then rebuild into **M.AHMAD**. The word stretches past the viewport and is **Flipped** into the hero headline, with no white flash. |
| 01 | Hero | Pinned and scrubbed: scale → letters separate → rotate → stretch → depth planes → compress into a single line. |
| 02 | About | The line unfolds into a grid composition. Grid lines draw, copy is revealed through masks, the grid rotates in 3D, then it splits into strips that slide apart. |
| 03 | Type Lab | DESIGN goes through STRETCH · COMPRESS · COLLIDE · FRAGMENT (canvas particles) · EXTRUDE (3D layers). It resolves to "EVERY FORM HAS A PURPOSE." and the screen splits in two. |
| 04 | Services | A 2×2 grid of giant numbers. GSAP **Flip** rearranges the grid as you scroll, and container-query type scales with it. Hovering a service distorts it with an SVG filter. |
| 05 | Readout | Counters scrubbed by scroll, plus the core stack (React, Next.js, WordPress, AI chatbots) and a tools ticker. |
| 06 | Work | Three typographic portals. The photography shows through the letterforms (SVG masks), and each project expands its image differently: inset, circle portal, or a zoom through the letter "I". |
| 07 | Trusted by | Two logo marquees that respond to scroll velocity. |
| 08 | Philosophy | A Three.js corridor of IMAGINATION. The field of view reacts to scroll velocity, the corridor opens into white space, then "THINK BEYOND THE FRAME." appears. |
| 09 | Contact | LET'S MAKE SOMETHING → HAPPEN., an orange line, contact details, and a magnetic, distorting **START A PROJECT ↗** button. |

These systems run across the whole page: crosshair cursor with contextual labels, living grid, section counter with progress, contextual scroll hints, velocity-responsive type, magnetic letters, and a live PK clock with coordinates, velocity and FPS readouts.

Accessibility: if `prefers-reduced-motion` is set, every scene freezes on a readable frame. If WebGL isn't available, the corridor falls back to CSS. Split text carries aria labels.

## Edit your content

- **Numbers:** in `index.html`, change the `data-to` values on the `.js-count` elements. The current values are placeholders.
- **Projects:** three real sites (Pixantra, Father & Sons Manpower, Brian Meshkin). Each `<article class="pj">` in `index.html` has `data-title`, `data-img` and its info text. Screenshots live in `assets/img/`.
- **Client logos:** edit the `LOGOS` array in `js/extras.js`. These are placeholder marks, so replace them with real client SVGs.
- **Social links:** in the footer of `index.html`.
- **Corridor:** the source is `src/corridor.js`. Rebuild it with `npm install && npm run build`, which writes `js/corridor.js`.

## Files

```
index.html
css/style.css, css/fonts.css
js/main.js       boot, Lenis, preloader → hero Flip, HUD, cursor, grid
js/scenes.js     hero, about, lab, services, contact
js/work.js       projects (SVG mask portals)
js/extras.js     readout, trusted-by, footer, magnetic type
js/corridor.js   Three.js corridor (built from src/corridor.js)
assets/          fonts, vendor libs, images
```
