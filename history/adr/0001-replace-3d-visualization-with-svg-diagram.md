# ADR 0001 — Replace 3D Visualization with Annotated SVG Diagram

- **Status**: Accepted
- **Date**: 2026-05-04
- **Deciders**: Ali Zaid (project owner)
- **Constitution version after**: 2.0.0
- **Supersedes**: Principle V "3D Visualization Containment" (constitution v1.0.1)

## Context

Cycle 0 of the Statics Calculator (NED ME-120) originally specced a Three.js + React
Three Fiber visualization stack for Cycle 4 ("3D Scene"). The plan called for
procedural geometry: `BinModel.tsx` using `CylinderGeometry`, `PoleModel.tsx` using
`BoxGeometry`, both composed under `Scene3D.tsx` with `@react-spring/three` marker
animation. Constitution Principle V (NON-NEGOTIABLE) mandated this stack and locked
the mm→Three.js scaling rule (1 unit = 100 mm).

During Cycle 0 spec review the project owner reconsidered. The Fusion 360 model of the
bin assembly already exists as a DWG with engineering-correct detail (wall thickness,
section cuts, dimension annotations) that procedural `CylinderGeometry` cannot
reproduce without significant modeling effort. Re-modeling the DWG in code would
duplicate work already invested in CAD and would lose fidelity in the process.

## Decision

Replace the entire 3D visualization stack with a 2D annotated SVG diagram:

- Export the Fusion 360 section view as SVG via `Drawing → Export → DXF → Inkscape →
  Save As Plain SVG` (paths only, no fonts, no Fusion metadata, mm units, viewBox
  origin at pole base centerline).
- Deliver as `/public/diagrams/bin-assembly.svg`.
- Render via `components/visualization/AnnotatedDiagram.tsx`: an `<img>` of the base
  SVG with an absolutely-positioned `<svg>` overlay whose viewBox matches the base
  exactly.
- Overlay layers: `CentroidMarker.tsx`, `CoMMarker.tsx`, `ForceVectorLayer.tsx`,
  `DimensionLayer.tsx`, `FBDLayer.tsx` — all under `components/visualization/`.
- Coordinate mapping (mm → SVG pixels) goes through `lib/dwgCoordinates.ts` only.
- Marker animation via `framer-motion`. No OrbitControls, no rotation.
- Drop from `package.json`: `three`, `@react-three/fiber`, `@react-three/drei`,
  `@react-spring/three`, `@types/three`.

## Options considered

### Option A — Annotated SVG overlay (CHOSEN)

Fusion-exported SVG `<img>` base + `<svg>` overlay for markers/vectors/dimensions.

- ✅ Crisp at any zoom (vector); engineering-correct presentation
- ✅ Bundle reduction ~400 KB (drops Three.js stack entirely)
- ✅ Simpler SSR story (no client-only WebGL)
- ✅ DWG fidelity preserved
- ❌ Base diagram does not deform with input changes (markers move; bin geometry
  doesn't). Acceptable trade-off — markers are the analytically meaningful layer.
- ❌ One-time DWG export pipeline to set up (Fusion → DXF → Inkscape).

### Option B — PNG-textured Plane in R3F (REJECTED)

High-res PNG export from Fusion as a texture on a flat `PlaneGeometry`, with 3D
markers and `OrbitControls`.

- ❌ PNG = raster = pixelates on zoom; bad for an engineering tool
- ❌ OrbitControls reveals parallax between flat plane and 3D markers; either lock to
  azimuth-only (essentially 2D with a gimmick) or accept visual incoherence
- ❌ Keeps the entire Three.js bundle for what is effectively a 2D presentation
- ❌ Texture re-export every time the DWG changes
- ➕ Preserves rotation interaction

### Option C — Parametric R3F (original constitution v1.0.1 plan, REJECTED)

Procedural `CylinderGeometry`/`BoxGeometry` derived from `binInputs`/`poleInputs`,
full Three.js scene.

- ✅ Diagram deforms live with input changes — strongest analytical story
- ✅ Full 3D rotation
- ❌ Cannot reproduce DWG detail (wall thickness, section cut, lid geometry) without
  significant modeling effort
- ❌ Duplicates CAD work already done in Fusion
- ❌ ~400 KB bundle cost
- ❌ More complex SSR story

## Consequences

**Positive**

- Constitution Principle V rewritten as "Annotated Diagram Containment" (v2.0.0).
- Bundle size drops by ~400 KB once the 3D stack is removed.
- Single coordinate-mapping site (`lib/dwgCoordinates.ts`) makes marker placement
  deterministic and reviewable in one file.
- Build Order steps 8 and 9 collapse from "3D Scene" + "FBD SVG Diagram" into a single
  "Annotated diagram + FBD overlay" step — both layers share the same SVG technology,
  the same viewBox, the same `dwgCoordinates.ts`.
- Engineering-correct vector presentation matches the conventions of the ME-120 course
  material.

**Negative**

- The diagram becomes a static reference image overlaid with dynamic markers. Changing
  `binInputs.height` from 850 mm to 1200 mm moves the centroid marker but does not
  redraw the bin. Mitigation: the input panel's numeric readouts and dimension overlay
  carry the live values; the marker positions are still analytically correct.
- DWG export pipeline must be re-run any time the canonical bin geometry changes. This
  is rare and is a one-time cost per geometry revision.
- Prior compliance with the R3F mandate is invalidated; any code or PR pre-dating
  v2.0.0 that targeted Principle V is out of scope.

**Neutral**

- Marker and force-vector colors retained verbatim (`#00d4ff` centroid, `#ff6b35` CoM,
  `#ff4757` weight, `#4f9cf9` reaction). Fixed-color invariants survive the stack swap.
- AR view (Build Order step 12) is unaffected — it was always going to use a different
  stack (WebXR / model-viewer) regardless of the 2D-vs-3D choice for the desktop view.

## Implementation impact

- `.specify/memory/constitution.md` v1.0.1 → v2.0.0 (companion commit
  `chore(constitution): replace 3D visualization with annotated diagram principle`).
- `specs/001-cycle-0-foundation/spec.md` — 4 surgical edits in companion commit
  `fix(spec): align Cycle 0 with annotated-diagram pivot`.
- Cycle 4 plan/tasks (not yet written) will spec the visualization components against
  this ADR rather than the original 3D plan.
- No existing code is invalidated because no implementation has begun — Cycle 0 is
  scaffolding-only and `components/visualization/` does not yet exist on disk.

## References

- Constitution v1.0.1 (pre-pivot): Principle V "3D Visualization Containment"
- Constitution v2.0.0 (post-pivot): Principle V "Annotated Diagram Containment"
- Spec: `specs/001-cycle-0-foundation/spec.md`
- Decision conversation: `history/prompts/001-cycle-0-foundation/0006-pre-implementation-readiness-gate.misc.prompt.md`
