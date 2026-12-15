# wheel-pixi

**Wheel of Fortune** — a modular, responsive 8-sector spinning wheel application built with [Pixi.js](https://pixijs.com/) v7 and [Vite](https://vitejs.dev/).

Live demo: https://giorgi-kobalia.github.io/wheel-pixi/

## Features

- **8-sector luxury wheel** — crimson, obsidian, and warm gold styling with crisp labels, static top pointer, winning-sector pulse highlight, and confetti celebration
- **Random or targeted spins** — spin randomly using the `Random` button, the center `SPIN` hub, or `Space`, or select any sector (`1–8`) directly
- **Smooth spin motion** — continuous acceleration and deceleration easing curve with full control locking during spins and win celebrations
- **Synthesized audio** — lightweight Web Audio API click and win-chord sound effects with zero external audio files
- **Responsive layout**:
  - **Desktop & Ultrawide** — spacious wheel stage alongside a compact, vertically centered control dock
  - **Tablet & Mobile Portrait** — stacked layout with a thumb-friendly 4-column sector grid below the wheel
  - **Mobile Landscape** — compact side-by-side split with safe-area padding
  - **Aspect-ratio safe canvas** — `ResizeObserver` and `visualViewport` handling prevent distortion or clipping on resize and orientation changes

## Tech Stack

- [Pixi.js](https://pixijs.com/) v7 — WebGL / Canvas rendering
- [Vite](https://vitejs.dev/) v5 — dev server and production bundler with vendor chunking
- Vanilla ES Modules & modern CSS (`100dvh`, `safe-area-inset`, CSS Grid / Flexbox)

## Architecture

- `src/config/` — wheel dimensions, spin timings, and color constants
- `src/state/` — reactive `WheelStore` managing sectors, spin state, pointer sector, and winner state
- `src/pixi/` — rendering and animation layer (`WheelStage`, `SpinController`, `WheelView`, `WheelRim`, `WheelSectors`, `CenterHub`, `WheelPointer`, `ConfettiSystem`) decoupled from DOM controls
- `src/ui/` — DOM controllers (`UIController`, `ControlsPanel`, `SectorGrid`, `StatusPill`)
- `src/audio/` — Web Audio API context provider and synthesized UI/win tones
- `src/utils/` — spin easing, angle math, and sector color assignment
- `src/styles/` — design tokens, base styles, layout, controls, and responsive media queries

## Project Structure

```text
index.html
vite.config.js
.prettierrc
.vscode/
  settings.json
  extensions.json
.github/workflows/static.yml
src/
  main.js
  config/
    constants.js
  utils/
    colors.js
    math.js
  state/
    store.js
  audio/
    audioContext.js
    tones.js
    soundEngine.js
  pixi/
    WheelStage.js
    SpinController.js
    wheel/
      WheelView.js
      WheelRim.js
      WheelSectors.js
      CenterHub.js
      WheelPointer.js
    effects/
      ConfettiSystem.js
  ui/
    UIController.js
    ControlsPanel.js
    SectorGrid.js
    StatusPill.js
  styles/
    main.css
    tokens.css
    base.css
    layout.css
    controls.css
    responsive.css
```

## Development

```bash
npm install
npm run dev
```

The development server runs at `http://localhost:3000/`.

## Build & Preview

```bash
npm run build
npm run preview
```

Production bundles are emitted to `dist/`.

## Deployment

Pushing to `main` triggers [`.github/workflows/static.yml`](.github/workflows/static.yml), which installs dependencies with `npm ci`, builds `dist/` via `npm run build`, and publishes the static output to GitHub Pages.
