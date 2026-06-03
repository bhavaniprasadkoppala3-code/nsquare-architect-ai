
## Goal
Currently the "AI 3D Model" page only shows a flat AI-generated image. Make it produce a real interactive 3D view the user can orbit, zoom, and pan — matching the existing dark/gold luxury theme.

## Approach
Use **React Three Fiber** + **drei** to render an interactive 3D scene built procedurally from the user's configuration (floors, building type, exterior finish, landscaping, furnishing). The AI-generated image is then applied as a textured backdrop / reference plane, and the procedural building model becomes the orbit-able 3D object.

Why procedural + AI image (not AI→3D mesh): Gemini returns a 2D image only. True image-to-mesh requires heavy external services (Meshy, CSM, TripoSR) that need separate paid API keys. A procedural model driven by the same form inputs gives a real, rotatable 3D view immediately, no extra keys, and stays on-brand.

## Changes

### 1. Dependencies
Add (pinned for React 18):
- `three@^0.160.0`
- `@react-three/fiber@^8.18.0`
- `@react-three/drei@^9.122.0`

### 2. New component `src/components/Building3DViewer.tsx`
- `<Canvas>` with dark background matching theme.
- Procedural building: stacked box geometry per floor, width/depth scaled by `buildingType`, material color/roughness chosen from `exterior` (Concrete / Glass / Brick / Stone / Wood).
- Windows as emissive plane grids per floor side.
- Optional ground plane + simple tree instances when `landscaping` is true.
- Roof style varies by `style` (flat for Modern/Minimalist, pitched for Colonial/Mediterranean).
- `<OrbitControls>` (drei) with damping, min/max polar angle, auto-rotate toggle.
- `<Environment preset="sunset">` + soft shadows for cinematic feel; gold-tinted accent light.
- `<ContactShadows>` underneath for grounding.
- Loading fallback via `<Suspense>` showing a spinning gold ring.

Props: `{ floors, buildingType, style, exterior, landscaping, furnishing }`.

### 3. Update `src/pages/AI3DModel.tsx`
- Keep existing AI image generation (used as a "Reference Render" thumbnail).
- Replace the result viewer block:
  - Primary panel: `<Building3DViewer ... />` in a 16:9 card, full orbit controls.
  - Controls overlay (top-right): toggle auto-rotate, reset view, toggle wireframe.
  - Secondary panel below: the AI-generated photoreal image labeled "AI Reference Render", with the existing Download button.
- "Download Render" continues to download the AI image. Add a second button "Export 3D Snapshot" that captures the canvas via `gl.domElement.toDataURL()` and downloads as PNG.
- Lazy-load the viewer with `React.lazy` so three.js doesn't bloat the initial bundle.

### 4. Theme integration
- Use existing CSS tokens via `hsl(var(--primary))` etc. read through `getComputedStyle` for accent lighting color; fallback to gold `#C9A84C`.
- No new colors added to `index.css`.

## Out of scope
- True AI photo→mesh reconstruction.
- Editable interior rooms / furniture placement.
- Multi-format 3D export (GLTF/OBJ). Can be added later via `GLTFExporter` from drei.

## Files touched
- `package.json` (deps)
- `src/components/Building3DViewer.tsx` (new)
- `src/pages/AI3DModel.tsx` (edit)
