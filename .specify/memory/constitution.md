<!--
SYNC IMPACT REPORT
==================
Version change: 1.0.1 → 2.0.0 (MAJOR — Principle V redefined; visualization stack swap)
Bump rationale: MAJOR because Principle V is renamed and rewritten from "3D Visualization
  Containment" to "Annotated Diagram Containment." Three.js / R3F / Drei /
  @react-spring/three are removed from the locked stack and replaced with a
  Fusion-exported SVG asset + framer-motion overlay. Prior compliance to "all 3D code
  MUST go through R3F" is invalidated; any code written against that rule is now out
  of scope. ADR 0001 captures the decision rationale and the three options considered.
  This release also widens Python compatibility from "3.12 exactly" to "3.12 or 3.13"
  to match the developer's installed toolchain — NumPy and FastAPI both fully support
  3.13, so the narrowing was not load-bearing.
Modified principles:
  - Principle V: "3D Visualization Containment" → "Annotated Diagram Containment"
Modified sections:
  - Header comment (L31) — stack tagline updated
  - Technology Constraints — 3D bullet removed; Animations bullet narrowed
  - Compatibility Requirements — Python widened to 3.12 or 3.13
  - 3D Visualization Rules → Diagram Rules (renamed and rewritten)
  - Build Order — steps 8 and 9 merged into a single "Annotated diagram + FBD overlay"
    step; downstream steps renumbered
Added sections: None
Removed sections: None (3D Visualization Rules renamed in place)
Templates requiring updates:
  - ✅ .specify/memory/constitution.md (this file)
  - ⚠ .specify/templates/plan-template.md — still pending from v1.0.0
  - ⚠ .specify/templates/spec-template.md — still pending from v1.0.0
  - ⚠ .specify/templates/tasks-template.md — still pending from v1.0.0
  - ✅ CLAUDE.md (project root) — unchanged, still aligned
Follow-up TODOs:
  - specs/001-cycle-0-foundation/spec.md — 4 surgical edits applied in companion
    commit `fix(spec): align Cycle 0 with annotated-diagram pivot`.
  - history/adr/0001-replace-3d-visualization-with-svg-diagram.md — created in
    companion commit `docs(adr): 0001 replace 3D with SVG annotated diagram`.

Prior history:
  Version 1.0.0 (2026-05-03) — initial ratification with 7 core principles.
  Version 1.0.1 (2026-05-03) — PATCH: explicit version pins + Compatibility Requirements.
-->

# Statics Calculator Constitution
<!-- NED University ME-120 | Stack: Next.js 14 + FastAPI + SVG diagrams + Gemini AI -->

## Core Principles

### I. Modular-First Build Order (NON-NEGOTIABLE)

Every feature MUST begin life as a standalone, independently testable module before it is
wired into the system. Backend calculation logic MUST be implemented and unit-tested in
`backend/services/{name}.py` before being imported into `routers/calculate.py`. Frontend
components MUST be developed against hardcoded mock data before being connected to the
Zustand store or live API. **Rationale:** isolation surfaces math and contract bugs early,
when they are cheap; integration-first development hides them behind plumbing.

### II. Bottom-Up Frontend Composition

UI MUST be composed bottom-up: atoms → sections → panels → pages. Components MUST live in
`components/{category}/{ComponentName}.tsx` matching the spec's folder structure exactly.
Components MUST NOT exceed 150 lines — split into subcomponents rather than extending.
React components MUST use named exports; default exports are reserved for Next.js page
files only. **Rationale:** small, composable units are easier to test, reuse, and reason
about; the line cap forces decomposition before complexity compounds.

### III. Single-Source State & Calculation Boundary

The Zustand store is the single source of truth for shared state — prop drilling beyond
one level is forbidden, and Redux/Context API for global state are forbidden. State
mutations MUST occur exclusively inside Zustand actions; no `setState`-style patterns
outside the store. Calculation logic lives **exclusively** in backend services — the
frontend displays results and never recalculates. **Rationale:** a single computation
authority eliminates client/server numerical divergence; a single state authority
eliminates the "which copy is right" class of bugs.

### IV. Strict Type & Contract Discipline (NON-NEGOTIABLE)

TypeScript strict mode MUST be enabled and `any` is forbidden. All TypeScript interfaces
MUST live in `lib/types.ts` — no inline type definitions in component files. All Pydantic
v2 models MUST declare every numeric `Field(...)` with `ge`/`le` bounds; unbounded numeric
inputs are forbidden. Every public Python function MUST carry a docstring with Args and
Returns. Every backend calculation step in API responses MUST conform to the shape
`{ step: int, title: str, formula: str, result: str }` — this contract is invariant.
Every backend route MUST return the envelope `{ "success": true, "data": {...} }` or
`{ "success": false, "error": "..." }`. **Rationale:** types and contracts are executable
documentation; breaking them silently is the most expensive failure mode in a
calculation product.

### V. Annotated Diagram Containment

SVG overlay components MUST live in `components/visualization/` only — no diagram code
anywhere else in the tree. The base diagram is a Fusion-exported SVG asset at
`/public/diagrams/bin-assembly.svg`; rendered as an `<img>` with an absolutely-positioned
`<svg>` overlay layer for markers, force vectors, and dimensions. The overlay's `viewBox`
MUST equal the base SVG's `viewBox` exactly. All millimeter-to-SVG-pixel coordinate
mapping MUST go through `lib/dwgCoordinates.ts` — inline conversions in component files
are forbidden. Bin-space origin is the pole base centerline; +y points up; the SVG
y-axis flip is handled at the overlay layer only. Marker and force-vector colors are
fixed by the Diagram Rules section and MUST NOT be altered. Marker position transitions
MUST animate via `framer-motion`; instant position jumps are forbidden. Three.js,
`@react-three/fiber`, `@react-three/drei`, and `@react-spring/three` are forbidden in
`package.json`. **Rationale:** vector diagrams are engineering-correct and crisp at any
zoom; a single coordinate-mapping site keeps marker placement deterministic; banning
the 3D stack removes ~400 KB from the initial bundle and simplifies SSR.

### VI. Security & Secret Boundary (NON-NEGOTIABLE)

`GEMINI_API_KEY` MUST be read only inside the Next.js server route at
`app/api/gemini/route.ts` — it MUST NOT appear in any client bundle. The `NEXT_PUBLIC_*`
prefix is reserved for values safe to expose to the browser; secrets MUST NOT use it.
All numeric inputs MUST be validated by Pydantic bounds on the backend regardless of
frontend validation. User-supplied strings MUST NOT be passed to ReportLab without
sanitization. CORS MUST allow only `localhost:3000` in development and the Vercel
production URL in production — wildcard origins are forbidden in production.
**Rationale:** the Gemini key is the highest-value secret in the system; bundling it,
even once, is irreversible. Backend validation is the only validation that matters
because frontend code is untrusted.

### VII. Spec-Driven Workflow Discipline

When a spec section is ambiguous, exactly one clarifying question MUST be asked before
any code is written. For architectural decisions not covered by this constitution, three
implementation options MUST be proposed and a selection awaited. Commits MUST follow
the `type(scope): description` format with types `feat | fix | style | refactor | test |
chore`. Constitution violations encountered during work MUST be flagged inline with
`⚠️ CONSTITUTION VIOLATION: [rule] — [what was found]`. Spec output placeholders of the
form `[PLACEHOLDER]` MUST be implemented as actual formulas — the literal string MUST
NOT be rendered. **Rationale:** the workflow rules are how the constitution actually
gets enforced day-to-day; they are not optional ceremony.

## Technology Constraints

- **Frontend:** Next.js **14.1.0 exactly** (App Router) with TypeScript strict mode —
  `any` is forbidden. Next.js 15.x is forbidden (App Router API differences).
- **Styling:** Tailwind CSS **v3 only** (v4's config format is incompatible) using only
  the custom theme tokens defined in `tailwind.config.ts`; arbitrary values are permitted
  only for one-off pixel corrections.
- **Diagram:** Fusion-exported SVG (paths only, no fonts, no metadata, mm units) loaded
  as a static asset under `/public/diagrams/`. Three.js, `@react-three/fiber`,
  `@react-three/drei`, `@react-spring/three`, and `@types/three` are forbidden in
  `package.json`.
- **State:** Zustand **v4** — v5 has breaking store API changes. Redux, Jotai, Recoil,
  and Context API for global state are forbidden.
- **Animations:** Framer Motion for both UI transitions and SVG marker/vector
  transitions — CSS keyframes for component-level animations are forbidden.
  `@react-spring/three` is forbidden.
- **Backend:** Python 3.12 or 3.13 (3.13 preferred if already installed) + FastAPI —
  strict Pydantic v2 (`pydantic==2.10.6`) models on all inputs/outputs. Pydantic v1
  syntax is forbidden. The 2.10.6 pin is the minimum version whose pinned
  `pydantic-core==2.27.2` ships Python 3.13 Windows wheels; 2.5.3 → 2.10.6 is fully
  API-compatible for `BaseModel`, `Field(ge=…, le=…)`, and validator decorators —
  the spec uses no APIs that changed in this range.
- **Math:** NumPy (`numpy==2.1.3`) for all numerical operations in backend services —
  raw Python math loops are forbidden where NumPy vectorization applies. The 2.1.3 pin
  is the minimum version with Python 3.13 wheels; the 1.x → 2.x diff only removes
  legacy aliases (`np.int_`, `np.float_`, etc.) that the spec does not use.
- **PDF export:** ReportLab server-side for engineering reports; `jsPDF` + `html2canvas`
  client-side for quick exports only.
- **AI:** `gemini-1.5-flash` exclusively — no other Gemini models (free-tier compliance).
- **HTTP client:** Axios in `lib/api.ts` — raw `fetch` in frontend code is forbidden.
- **Equation rendering:** `react-katex` — MathJax and plain-unicode approximations are
  forbidden.

## Code Quality Standards

- React components MUST NOT exceed 150 lines.
- Backend service functions MUST NOT exceed 60 lines — extract helpers.
- Every Pydantic numeric `Field(...)` MUST declare `ge`/`le` bounds.
- Every public Python function MUST have a docstring with Args and Returns sections.
- Every TypeScript interface MUST live in `lib/types.ts`.
- Every backend calculation step MUST return `{ step, title, formula, result }`.
- React components MUST use named exports (Next.js page files excepted).
- Zustand actions MUST be the only mutation site for global state.
- Every numeric value displayed in the UI MUST pass through `.toFixed(3)` or equivalent.
- Backend `services/` functions MUST achieve ≥ 80% test coverage.

## File, Folder, and API Contract Rules

- New backend calculation logic → `backend/services/{name}.py`, then imported into
  `routers/calculate.py`.
- New frontend UI section → `components/{category}/{ComponentName}.tsx` matching the
  spec's folder layout exactly.
- Shared constants (defaults, material presets) → `frontend/lib/constants.ts` only;
  hardcoded constants inside components are forbidden.
- Frontend env vars: `NEXT_PUBLIC_API_URL` and `GEMINI_API_KEY` only.
- Backend env vars: none beyond what Render injects.
- All `.env` files are gitignored; `.env.example` MUST be provided with placeholder values.
- Every backend route returns the envelope `{ success: true, data: {...} }` or
  `{ success: false, error: "..." }`.
- `POST /calculate` MUST return all four sections together: `centroid`, `com`,
  `equilibrium`, `stability`. Partial responses are forbidden.
- API payloads use **millimeters** for dimensions, **kilograms** for masses, **Newtons**
  for forces. Unit conversion happens only in the frontend display layer.
- CORS allows `localhost:3000` in development and the Vercel production URL only;
  wildcard origins are forbidden in production.

### Compatibility Requirements

- **Node.js**: ≥ 18.17.0 (Next.js 14 minimum).
- **Python**: 3.12 or 3.13 (3.13 preferred if already installed). NumPy and FastAPI
  fully support both.
- **Desktop browsers**: Chrome 120+, Firefox 121+, Safari 17+.
- **Mobile (AR)**: Android Chrome 111+ (Cycle 13 concern; surfaced here so AR-incompatible
  changes are caught early).
- All Python dependencies in `requirements.txt` MUST be pinned with `==`; ranges and
  carets are forbidden because Render reinstalls on every deploy.
- All npm dependencies in `package.json` MUST be pinned to exact versions; carets and
  tildes are forbidden for the locked stack (Next.js, React, Tailwind, Framer Motion,
  Zustand, Axios). Type packages (`@types/*`) and dev tooling MAY use carets.

## Diagram Rules

- Coordinate mapping: millimeters → SVG pixel space MUST go through
  `lib/dwgCoordinates.ts` only. Inline `* scaleFactor` calculations in component files
  are forbidden.
- The overlay `<svg>` `viewBox` MUST equal the base SVG `viewBox` exactly. A marker at
  `x=305` therefore means 305 mm in bin-space.
- Bin-space origin: pole base centerline = `(0, 0)`; `+y` is up. SVG y-axis flip is
  handled at the overlay layer only (not in `dwgCoordinates.ts`, not in marker
  components individually).
- Centroid marker color: `#00d4ff` (cyan) — fixed.
- Center-of-Mass marker color: `#ff6b35` (orange) — fixed.
- Force vector arrows: `#ff4757` (red) for weights, `#4f9cf9` (blue) for reactions —
  fixed.
- Markers MUST animate via `framer-motion` (`motion.circle`, `motion.path`, etc.) on
  every result update; instant position jumps are forbidden.
- DWG export pipeline (Fusion 360 → SVG): create a Drawing from the model, place the
  **section view** (canonical primary), `Output → Export → DXF`, open in Inkscape,
  `File → Save As → Plain SVG`. Exported SVG MUST contain: paths only (text converted
  to paths), no embedded fonts, no Fusion metadata layers, mm units, viewBox origin
  at pole base centerline. Deliverable path: `/public/diagrams/bin-assembly.svg`.

## Gemini AI Rules

- The system prompt MUST always include the current `calculationContext` JSON.
- Max tokens per request: 1000.
- Model: `gemini-1.5-flash` exclusively. Free tier is 1,500 requests/day; retry loops
  that could burn quota are forbidden.
- Suggested prompt chips are hardcoded in `GeminiAssistant.tsx` and MUST NOT come from
  the API.

## Build Order (Mandatory Sequence)

1. Backend services (centroid → com → equilibrium → stability) with unit tests
2. FastAPI routers + Pydantic models
3. Zustand store + TypeScript types
4. `lib/api.ts` client
5. Input Panel components (no diagram, no results yet)
6. Results Panel (wired to mock data)
7. Connect Input → API → Results (full loop, no diagram)
8. Annotated diagram + FBD overlay (AnnotatedDiagram → CentroidMarker → CoMMarker →
   ForceVectorLayer → DimensionLayer → FBDLayer), all under `components/visualization/`,
   sharing `lib/dwgCoordinates.ts` and the `bin-assembly.svg` viewBox
9. Gemini AI Assistant
10. Share URL + Comparison Mode
11. PDF Export
12. AR View (last — most experimental)
13. Deployment (Render backend → Vercel frontend)

Skipping ahead in this sequence is forbidden without an explicit ADR justifying the
deviation. **Rationale:** verifying the math before visualizing it is the single most
effective defense against the most common failure mode on this class of project.

## Governance

This constitution supersedes all other practices, conventions, and ad-hoc preferences.
All pull requests, code reviews, and AI-assisted code generations MUST verify compliance
with the principles and rules herein.

**Amendment Procedure**

1. Amendments MUST be proposed in writing as a PR that updates this file.
2. The PR MUST include a Sync Impact Report (see top of this file) and a clear rationale.
3. Dependent templates (`plan-template.md`, `spec-template.md`, `tasks-template.md`) and
   any agent-guidance files MUST be updated in the same PR or explicitly listed as
   pending follow-ups.
4. The amendment MUST be approved by the project owner before merge.

**Versioning Policy** (semantic versioning applied to governance, not code)

- **MAJOR**: backward-incompatible governance changes — principle removals or redefinitions
  that invalidate prior compliance.
- **MINOR**: a new principle or materially expanded section.
- **PATCH**: clarifications, wording fixes, non-semantic refinements.

**Compliance Review**

- Every PR description MUST state which principles it touches and how compliance was
  verified.
- Constitution violations discovered during work MUST be flagged inline using
  `⚠️ CONSTITUTION VIOLATION: [rule] — [what was found]` and either fixed in the same PR
  or filed as a follow-up issue before merge.
- Architecturally significant decisions MUST trigger an ADR suggestion per the
  Spec-Driven Development workflow; ADRs are stored under `history/adr/`.
- Runtime development guidance lives in `CLAUDE.md` at the repository root and MUST stay
  consistent with this constitution.

**Version**: 2.0.0 | **Ratified**: 2026-05-03 | **Last Amended**: 2026-05-04
