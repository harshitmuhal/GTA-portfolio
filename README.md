# Afterhours Engineering

An original real-time cinematic portfolio for Harshit Muhal. A continuous, procedural 3D coastal city carries four scenes: arrival, engineering impact, engineer dossier, and technical arsenal with a contact finale.

## Experience

- A six-second coastal dive, street-level fly-through, and banked aerial title reveal on arrival.
- An original SVG heavy-lift helicopter carries the actual name typography, releases it into position, retracts its slings, and banks away. Replay repeats the delivery; navigation, scrolling, and reduced motion skip it cleanly.
- Scroll-controlled perspective camera with fast district transitions, changing field of view, camera banking, velocity streaks, chromatic separation, and radial motion blur.
- **Start the run / Auto tour** directs the entire camera journey automatically. Scrolling or touching the screen cancels the tour.
- **Drive mode** puts the visitor behind the wheel: W/Up accelerates, S/Down brakes or reverses, A/D or Left/Right steers, Escape exits. Touch controls are included on mobile.
- Replay the opening with the circular-arrow control. Motion can be paused at any time.

## Animation lab

`/animations/phoenix` is a separate, lazy-loaded SVG phoenix with artwork, silhouette, and animated wing-structure inspection modes. It does not change the portfolio's four scenes. Its 3.2-second hovering wingbeat uses articulated joints, feather lag, and deforming flame tongues; the design and motion direction were approved before finalizing the webpage. No video export is included.

Artwork lives in `src/graphics/phoenix.ts`. `phoenix-motion.ts` calculates absolute-time poses and precomputes synchronized Web Animations keyframes at 60 fps. Flame silhouettes, inner heat, and hot cores deform in separate layers, avoiding expensive per-frame path morphing. Playback, pause, and seeking share one document timeline; no accumulating simulation or independent animation loops are used. Reduced motion starts paused. The download contains the still SVG. `vercel.json` supports direct navigation and refreshes on this route.

## Local development

```sh
npm install
npm run dev
```

Open the localhost URL printed by Vite.

```sh
npm run lint
npm run build
npm run preview
```

## Deploy to Vercel

Import this directory as a Git repository into Vercel. Select the **Vite** preset, build command `npm run build`, and output directory `dist`. Alternatively run `npx vercel` from this directory. No environment variables or backend services are required.

## Content and assets

Verified resume facts and contact links live in `src/data/portfolio.ts`. The downloadable source resume is `public/Harshit-Muhal-Resume.pdf`. Update both when changing professional information.

The city is generated in `src/engine/` with native WebGL: no Three.js, downloaded models, stock images, Rockstar assets, or videos. Original SVG billboard artwork is uploaded to a small texture atlas. The original layered SVG city remains the automatic fallback when WebGL is unavailable. The lazy-loaded renderer adds approximately 10 KB gzipped to the application.

`camera.ts` contains the cinematic route and opening shots. `geometry.ts` builds the architecture, roads, palms, sports cars, and helicopter. `shaders.ts` handles procedural windows, animated water, sky, atmospheric depth, and post-processing. `world.ts` owns rendering, adaptive resolution, chase-camera physics, input, and resource disposal.

Barlow Condensed, DM Sans, and Space Mono are bundled locally through Fontsource, with their open-source licenses in the installed packages. The page makes no third-party font or image requests.

The motion control pauses world simulation and removes scroll-driven content transforms. OS reduced-motion preferences are respected automatically; scene navigation still selects the correct static camera angle. Rendering pauses in background tabs. Pixel density is capped by a device-specific pixel budget; adaptive resolution recovers when performance improves. Derivative-filtered facade windows, mipmapped billboards, selective edge filtering, and Fresnel-reflective crossing ocean waves keep the world crisp. Mobile has adapted content layouts and touch driving controls.

## Browser checks

```sh
npx playwright install chromium
npm test
```

Tests build and serve the production bundle, then cover real WebGL startup, actual camera travel, automatic-tour cancellation, playable driving, touch controls, reduced-motion simulation pause, keyboard-accessible skills, contact navigation, resume delivery, narrow screens, runtime errors, and the no-WebGL fallback.

On older macOS releases unsupported by Playwright's bundled Chromium, use an installed Google Chrome browser with `PLAYWRIGHT_CHROME_CHANNEL=chrome npm test`.
