# Plan: Image → 3D Mesh via Stability Stable Fast 3D

## Introduction
Today the AI 3D Model page generates a 2D photoreal render with Gemini, then either (a) builds a procedural box-stacked building from the form inputs, or (b) approximates shape via a vision-JSON pass and a displacement map on a plane. Neither produces a true mesh that matches the render. We will integrate **Stability AI Stable Fast 3D** (`/v2beta/3d/stable-fast-3d`), which returns a real `.glb` mesh from a single image, and render it in the existing React Three Fiber viewer — keeping the dark/gold luxury theme untouched.

## Analysis of Current Process
- `supabase/functions/generate-design` → Gemini photoreal PNG (data URL).
- `supabase/functions/analyze-design` → Gemini vision returns coarse JSON (floors, roof, color…).
- `src/components/Building3DViewer.tsx` → procedural boxes + optional displacement plane using the PNG.
- Limitations: geometry is not derived from the render; displacement on a flat plane gives bas-relief, not a true 3D building; window/roof variety is templated.

## Instamesh Integration Plan (Stable Fast 3D)
Stability's SF3D endpoint accepts a single image and returns a binary GLB in ~3–10 s — ideal for an auto-step right after the Gemini render.

### 1. Secret
Add `STABILITY_API_KEY` via the secrets tool (user-provided; obtained from platform.stability.ai → API Keys).

### 2. New edge function `supabase/functions/generate-mesh/index.ts`
- Input: `{ imageUrl: string }` (data URL or http URL of the Gemini render).
- Steps:
  1. Fetch / decode the image to a Blob (PNG/JPEG).
  2. POST `multipart/form-data` to `https://api.stability.ai/v2beta/3d/stable-fast-3d` with fields `image`, `texture_resolution=1024`, `remesh=quad`, `foreground_ratio=0.85`.
  3. Headers: `Authorization: Bearer ${STABILITY_API_KEY}`, `Accept: model/gltf-binary`.
  4. On 200, read the GLB `ArrayBuffer`, base64-encode, return `{ glb: "data:model/gltf-binary;base64,..." }`.
  5. Map upstream errors (400 content policy, 402 credits, 429 rate, 5xx) to clear JSON errors with CORS headers.
- Config: default `verify_jwt = false` (consistent with the other AI functions); no extra `config.toml` change needed.

### 3. Viewer changes — `src/components/Building3DViewer.tsx`
- Add prop `meshUrl?: string | null`.
- New `<GeneratedMesh url={meshUrl} />` using `useGLTF` from `@react-three/drei` (already installed). Auto-center & scale with `<Bounds fit clip observe>` so any returned mesh fits the camera. Apply `Environment preset="sunset"` lighting that already exists; preserve gold accent light.
- When `meshUrl` is present, render the GLB **instead of** the procedural boxes (still show ground, trees, contact shadows). Keep wireframe + auto-rotate toggles working by traversing the loaded scene and toggling `material.wireframe`.
- Keep `aiShape` / displacement path as fallback when mesh generation fails.

### 4. Page wiring — `src/pages/AI3DModel.tsx`
- After `generate-design` succeeds and `setGeneratedImage(...)` runs:
  - Set processing step "Reconstructing high-fidelity 3D mesh…".
  - Invoke `generate-mesh` with the returned image; on success `setMeshUrl(data.glb)`.
  - On failure, toast a soft warning and fall back to the existing analyze-design → procedural path (no hard fail — user still sees something).
- Pass `meshUrl` to `<Building3DViewer ... />`.
- Add a "Download GLB" button next to "Download AI Render" when `meshUrl` is set (`<a href={meshUrl} download="nsquare-model.glb">`).
- Extend "Export 3D Snapshot" unchanged (canvas `.toDataURL()`).

### 5. I/O format summary
| Stage | Input | Output |
|---|---|---|
| generate-design | prompt | PNG data URL |
| generate-mesh (new) | image data URL | GLB data URL (base64) |
| Building3DViewer | floors, style…, aiImageUrl, aiShape, **meshUrl** | interactive scene |

## Challenges and Solutions
- **Floor plans are top-down, SF3D expects a 3/4 view.** We already convert the floor plan into a photoreal exterior render via Gemini first — SF3D consumes that render, not the raw plan. Keep this order.
- **GLB payload size** (often 2–8 MB). Returning as base64 data URL is fine for one-off; if it gets large we can switch to a Supabase Storage upload and return a signed URL (out of scope unless needed).
- **Latency** (~5–10 s). Already inside the processing overlay; add the new step label so users see progress.
- **Content-policy / credit errors from Stability.** Surface a toast and gracefully fall back to procedural viewer; do not block the user.
- **Mesh scale/orientation varies.** `<Bounds fit>` from drei normalizes camera framing; set `meshRef.rotation.y` adjustable via existing auto-rotate.
- **Bundle size.** `useGLTF` is part of drei (already in deps) — no new packages.

## Files Touched
- `supabase/functions/generate-mesh/index.ts` (new)
- `src/components/Building3DViewer.tsx` (add GLB loader path)
- `src/pages/AI3DModel.tsx` (invoke mesh fn, pass `meshUrl`, add download button)
- Secret: `STABILITY_API_KEY` (added via secrets tool)

## Out of Scope
- Switching GLB delivery to Storage bucket + signed URL.
- Interior room reconstruction (SF3D returns exterior shell only).
- Editable mesh / retopology UI.

## Conclusion
This replaces the approximate displacement-on-a-plane approach with a true single-image-to-mesh pipeline using Stable Fast 3D, while preserving the existing dark/gold theme, the procedural fallback, and all current controls. The change is additive (one new edge function, one prop on the viewer, one extra step in the page flow) and ships behind the same processing overlay the user already sees.