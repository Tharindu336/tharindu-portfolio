# TA/OS — Tharindu Abeysinghe Portfolio

An interactive particle-field portfolio. One persistent WebGL field of ~42,000 GPU particles (16,000 on phones) lives behind every page and morphs into a different form for each route, section and project. It's built with Vite, React, React Router, Three.js (custom GLSL), Framer Motion, Lenis and Tailwind CSS.

## Routes

| Path          | Page                          | Field shape            |
| ------------- | ----------------------------- | ---------------------- |
| `/`           | Index — name formed in particles | Identity (text)     |
| `/work`       | Filterable systems index      | Globe                  |
| `/work/:slug` | Project case study            | Project's own shape    |
| `/about`      | Subject profile               | Helix                  |
| `/contact`    | Channels                      | Portal                 |
| `*`           | Signal lost (404)             | Entropy                |

The site runs in the dark theme everywhere (`sceneFor` in `src/App.jsx`). `theme light` in the terminal switches to the paper theme until the next navigation.

`vercel.json` rewrites every path to `index.html`, so deep links and refreshes work in production.

## Interactions

- **Move:** the cursor repels particles. Fast sweeps fling them, and moving particles heat up orange.
- **Click / tap:** fires a shockwave ring.
- **Hold:** creates a gravity-well vortex. Releasing blasts the particles outward; the longer the hold, the stronger the blast.
- **Scroll:** sends turbulence through the flow field, stretches the starfield into streaks, and leans the page content with scroll speed. On the index, scrolling scatters the name toward the camera into depth-of-field bokeh.
- **Boot:** the field collapses into a singularity (core, accretion disk, polar jets), then detonates into the name.
- **Navigate:** every route change is a hyperspace jump: the field rushes past the camera with a zoom blur and chromatic split, then rebuilds as the next page's shape. Project pages glow in each project's `accent` colour.
- **Terminal:** press `` ` ``, `/` or `Ctrl+K`. Try `help`, `ls`, `open neuroaurum`, `shape core`, `shock`, `warp`, `bang`, `theme light` or `sound on`.
- **Sound:** synthesized with Web Audio (no audio files). Off by default; toggle it in the HUD.

## How the field works

- `src/scene/shapes.js` — generators that turn each shape into exactly N points.
- `src/scene/ParticleField.jsx` — GPU physics. Position and velocity live in float textures, updated each frame through ping-pong buffers (`GPUComputationRenderer`). Forces: a spring toward the target shape, a flow field, cursor repel and drag, the gravity well, and shockwaves.
- `src/scene/post.js` — the cinematic pipeline. Particles and stars draw additively into a float light buffer, as signed light relative to the background, so the same pipeline works in both themes. The buffer then goes through feedback light trails, a 5–6 level dual-filter bloom, and a composite pass. The composite adds the nebula background, shockwave lensing, chromatic aberration, the warp zoom blur, a flash, and soft-clipping.
- `src/scene/stars.js` — the deep-space starfield, drawn as points plus velocity streaks.
- `src/lib/sound.js` — the synthesizer: drone, interface blips, swooshes when the field reshapes, and the shockwave boom.
- `src/lib/sceneStore.js` — decides what the field shows. Priority: **terminal → hover → scroll zone → page**.
  - `hoverShape(shape)` — spread these handlers on any element to morph the field while it's hovered.
  - `<ShapeZone shape="...">` — morphs the field while that section crosses the middle of the screen.

## Editing content

All copy lives in `src/data/content.js`. Each project's `art` key picks its field shape: `surface`, `phone`, `pulse`, `curve`, `blocks`, `slots`, `gallery`, `graph`, `mines` or `layers`. To show an email on the Contact page, set `profile.email`.

## Develop / build

Requires Node.js 18+.

```
npm install
npm run dev        # http://127.0.0.1:5173
npm run build      # outputs dist/
npm run preview    # serves the production build
```
