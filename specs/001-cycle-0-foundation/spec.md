# Feature Specification: Cycle 0 — Foundation & Scaffolding

**Feature Branch**: `001-cycle-0-foundation`
**Created**: 2026-05-03
**Status**: Draft
**Input**: User description: "Cycle 0 — Foundation & Scaffolding Specification — Statics Calculator | NED ME-120 | Next.js 14 + FastAPI + Tailwind + Zustand"

## Glossary

- **Cycle 0** ↔ feature directory `specs/001-cycle-0-foundation/` ↔ git branch
  `001-cycle-0-foundation`. The phrases are interchangeable in this document.
- **Verification baseline** ↔ a modern (≤4 yr old) developer laptop on a strong
  network. All sub-second performance targets in this spec assume this baseline.

## Assumptions

- Render is the backend host and Vercel is the frontend host (monorepo deploys both from one push).
- Node.js ≥ 18.17.0 and Python 3.12 are the developer baseline; no other runtime versions are supported.
- "Developer laptop used for verification" is a modern (≤4 yr old) laptop on a strong network — performance targets are written against that baseline.
- All numeric inputs/outputs travel over the API in millimeters / kilograms / Newtons; no unit-conversion layer exists in Cycle 0.
- A single contributor (or single agent session) executes all four phases sequentially; no multi-agent coordination is required in Cycle 0.
- The `cycle-0-foundation` branch (un-numbered) was an earlier draft; the active branch and spec directory for this feature are numbered `001-cycle-0-foundation`.
- Pre-existing root-level Python artifacts (`main.py`, `pyproject.toml`, `uv.lock`, `.python-version`, `.venv/`) are leftovers from an earlier `uv` experiment. The constitution mandates `pip + requirements.txt`, so:
  - `main.py` MUST be moved into `backend/main.py` during implementation (FR-012 governs its final shape).
  - `pyproject.toml`, `uv.lock`, `.python-version`, `.venv/` MUST NOT be referenced by any backend code, deploy script, or CI step. They MAY remain on disk for historical reference (gitignore as appropriate) but they are not the source of truth.

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Backend stub responds to default-input calculation request (Priority: P1)

A frontend developer (or downstream agent) sends a `POST /calculate` to the running
FastAPI app on `localhost:8000` with the spec's default bin/pole/loading inputs and
receives a successful, schema-valid stub response. This is the critical contract that
unblocks all parallel frontend/backend work in Cycle 1+.

**Why this priority**: Without an HTTP contract that returns successfully, no later
cycle can start — the frontend cannot build against an API that doesn't exist, and the
backend cannot be tested in isolation from the calculation services that don't exist
yet. The stub IS the contract.

**Independent Test**: Run `uvicorn main:app --reload`; `curl -X POST
localhost:8000/calculate -H "Content-Type: application/json" -d @default_inputs.json`;
verify HTTP 200 and JSON body `{ "success": true, "data": {} }`. Also verify
`GET /health` → `{ "status": "ok" }`.

**Acceptance Scenarios**:

1. **Given** the FastAPI app is running on the verification baseline (see Glossary),
   **When** I `GET /health`, **Then** the response is HTTP 200 with body
   `{ "status": "ok" }` in under 200 ms.
2. **Given** the FastAPI app is running on the verification baseline, **When** I
   `POST /calculate` with a spec-compliant `CalculationRequest` body, **Then** the
   response is HTTP 200 with body `{ "success": true, "data": {} }` in under 500 ms.
3. **Given** I `POST /calculate` with a numeric input that violates a Pydantic
   `ge`/`le` bound, **Then** the response is HTTP 422 with a Pydantic validation error
   payload — not a 500.
4. **Given** I `POST /export/pdf`, **Then** the response is HTTP 200 with body
   `{ "success": true, "data": { "message": "stub" } }`.

---

### User Story 2 — Frontend renders the dark 3-panel shell with no console errors (Priority: P1)

A developer running `npm run dev` in `frontend/` opens `http://localhost:3000` and sees
the dark themed 3-panel layout (Input | Visualization | Results) with the static Navbar
and Footer rendered. Browser console is clean. This proves the Tailwind theme, font
loading, App Router shell, and component structure are all wired correctly.

**Why this priority**: P1 alongside Story 1 because the frontend shell is the second
half of the integration contract. A working backend with no UI to consume it (or vice
versa) blocks Cycle 1 just as completely as a missing endpoint.

**Independent Test**: `cd frontend && npm run dev`; open `localhost:3000`; visually
verify dark background `#0d0d1a`, Inter font in body, JetBrains Mono available, 3-panel
grid visible, Navbar with logo + course label, Footer with member names. DevTools
console shows zero errors and zero warnings.

**Acceptance Scenarios**:

1. **Given** `npm run dev` is running, **When** I open `localhost:3000`, **Then** the
   page renders within 3 seconds with the dark theme applied at the `<html>` level.
2. **Given** the page is loaded, **When** I open DevTools, **Then** the console shows
   zero errors and zero warnings.
3. **Given** I run `npx tsc --noEmit`, **Then** the command exits with code 0.
4. **Given** I run `npm run lint`, **Then** the command exits with code 0.
5. **Given** I run `npm run build`, **Then** the command exits with code 0 and
   `.next/` is produced.

---

### User Story 3 — Zustand store and Axios client are typed and importable (Priority: P1)

A developer can import `useStore` from `lib/store.ts` and call `useStore.getState()`,
receiving typed default values for `binInputs`, `poleInputs`, `loadingInputs`, and a
`results: null` slice. They can also import `calculateAll` from `lib/api.ts` and the
function signature is fully typed against `CalculationRequest`/`CalculationResponse`.

**Why this priority**: The store and API client are the connective tissue every
component in every later cycle will import. Locking the typed shape and default values
in Cycle 0 means components in Cycles 1-13 only ever read/write through these
established surfaces — no ad-hoc state, no ad-hoc fetch calls.

**Independent Test**: In a temporary `app/_test/page.tsx`, write
`const s = useStore.getState(); console.log(s.binInputs.outerDiameterTop)` and verify
it logs `610`. Then call `await calculateAll(s.binInputs, s.poleInputs, s.loadingInputs)`
— the call MUST type-check without `as any` casts because the store slices are typed
against the same `BinInput`/`PoleInput`/`LoadingInput` interfaces that `calculateAll`
expects. Verify the response is the stub envelope. Delete the temporary page after
verification.

**Acceptance Scenarios**:

1. **Given** the store is imported, **When** I read `useStore.getState().binInputs`,
   **Then** all 7 fields match the `DEFAULT_BIN` constant exactly.
2. **Given** the store is imported, **When** I read `useStore.getState().results`,
   **Then** the value is `null`.
3. **Given** `lib/api.ts` is imported, **When** I call `calculateAll(...)` with valid
   input shapes, **Then** the request is sent to `NEXT_PUBLIC_API_URL` and the response
   matches the `{ success, data }` envelope.

---

### User Story 4 — Repository, MCP, and CLAUDE.md are publishable (Priority: P2)

A maintainer pushes the initial commit to GitHub and the repository is in a state where
a fresh clone can `npm install && uvicorn main:app` without secret leakage and a new
contributor can read `CLAUDE.md` to know the current cycle.

**Why this priority**: P2 because it's a discoverability/governance concern, not a
functional blocker. Stories 1-3 prove the system works locally; Story 4 proves it can
be shared.

**Independent Test**: secret-leak check is the same one as SC-008 (run `git grep -l
GEMINI_API_KEY -- '*.ts' '*.py'` and verify the only match is `.env.example`).
Additionally: `cat .gitignore` shows `.env*`, `__pycache__`, `.next`, `node_modules`,
`*.wasm`; `cat CLAUDE.md` shows current phase heading set to "Cycle 0".

**Acceptance Scenarios**:

1. **Given** a fresh clone, **When** I run `git ls-files | grep -E '\.env$|\.env\.local$'`,
   **Then** the output is empty.
2. **Given** the repo, **When** I `cat .mcp.json`, **Then** filesystem and github MCP
   servers are configured.
3. **Given** Cycle 0 is complete, **When** I `cat CLAUDE.md`, **Then** the current
   phase line reads "Cycle 1 — Centroid Calculation".

---

### Edge Cases

- **Pydantic v1 syntax leaks in**: a contributor writes `class Config: ...` instead of
  `model_config = ConfigDict(...)`. Pydantic v2 raises a deprecation warning that must
  be treated as a build failure during code review.
- **CORS misconfiguration on first deploy**: covered normatively by FR-013 (wildcard
  forbidden). The deploy script enforcement is a Cycle 0+ deploy concern, not part of
  this scaffolding cycle.
- **Float package versions in `requirements.txt`**: Render auto-redeploys and a minor
  release of FastAPI silently breaks the app. Mitigated by exact-pin (`==`) policy from
  the constitution.
- **Fusion-exported SVG carries presentation metadata**: a contributor exports the
  bin DWG directly from Fusion's Design workspace as SVG and the result embeds
  presentation-mode `<inkscape:*>` and `<sodipodi:*>` namespaces plus a non-mm
  `viewBox`. Mitigated by the constitution's mandated export pipeline (Drawing
  workspace → DXF → Inkscape → Plain SVG; paths only, no fonts, no metadata, mm
  units, viewBox origin at pole base centerline).
- **DWG asset bundled in client JS**: Next.js statically inlines small SVG imports
  via `next/image`. The base diagram MUST be referenced as a static path under
  `/public/diagrams/` (not `import` ed) so it ships as a separate asset, not as
  part of the JS bundle.
- **`GEMINI_API_KEY` accidentally committed**: pre-commit `git grep` check or, at
  minimum, a CI job MUST scan committed text for the literal `GEMINI_API_KEY=` outside
  `.env.example`.

## Requirements *(mandatory)*

### Functional Requirements — Repository & Tooling

- **FR-001**: System MUST be a single git repository whose target top-level layout is:
  - `backend/` — created in this cycle by relocating the existing root-level `main.py`
    into `backend/main.py` (alongside `routers/`, `models/`, `requirements.txt`,
    `render.yaml`); after the move the project root MUST NOT contain a top-level
    `main.py`.
  - `frontend/` — created fresh in this cycle by `npx create-next-app@14.1.0 frontend`.
  - `docs/` — already present; remains the home of `MEGA_SPEC.md` and any reference docs.
- **FR-001b**: The pre-existing `uv` artifacts at the project root (`pyproject.toml`,
  `uv.lock`, `.python-version`, `.venv/`) MUST be removed before this cycle is closed.
  Rationale: the constitution mandates `pip + requirements.txt` as the single source of
  Python-dependency truth; leaving `uv` artifacts on disk creates two competing
  authorities and risks Render reinstalling the wrong tree. `pyproject.toml` and
  `uv.lock` MUST be deleted (not merely gitignored). `.python-version` and `.venv/`
  MAY remain on disk but MUST be added to `.gitignore` and MUST NOT be referenced by
  `requirements.txt`, `render.yaml`, CI scripts, or any backend module.
- **FR-002**: `.specify/memory/constitution.md` MUST exist and be readable by Claude
  Code at session start. This file is the canonical project constitution; no copies
  in `docs/` are required.
- **FR-003**: System MUST provide a `.gitignore` that excludes `.env*`, `__pycache__`,
  `.next`, `node_modules`, and `*.wasm`.
- **FR-004**: System MUST provide a `CLAUDE.md` at the project root with a current-phase
  heading; the heading MUST read "Cycle 0" while this cycle is in progress and MUST be
  updated to "Cycle 1 — Centroid Calculation" before this cycle is closed.
- **FR-005**: System MUST provide a `.mcp.json` configuring filesystem and github MCP
  servers.

### Functional Requirements — Backend

- **FR-010**: Backend MUST use FastAPI on Python 3.12 with Pydantic v2 (`pydantic==2.5.3`).
- **FR-011**: `requirements.txt` MUST pin every dependency with `==` (no ranges, no
  carets).
- **FR-012**: `main.py` MUST contain only app instantiation, CORS middleware, and
  router registration — no business logic, no NumPy imports.
- **FR-013**: `main.py` MUST configure CORS `allow_origins` as an explicit list
  including `http://localhost:3000` exactly; wildcard `"*"` is forbidden.
- **FR-014**: `models/input_models.py` MUST define `BinInput`, `PoleInput`,
  `LoadingInput`, and `CalculationRequest` with every numeric field carrying
  `Field(..., ge=..., le=...)` bounds derived from the spec. The field set and
  spelling MUST mirror the frontend defaults exactly: `BinInput` contains the 8
  fields from FR-030 (including `density`), `PoleInput` contains the 6 fields from
  FR-031 (including `density` and the spelling `bracThickness`), and `LoadingInput`
  contains the 2 fields from FR-031 (`trashMassKg`, `gravity`). Field bounds
  (`ge`/`le`) are filled by the implementer using physically reasonable ranges and
  documented inline; bound values are not part of this FR but each field MUST have
  both bounds.
- **FR-015**: `models/output_models.py` MUST define empty result-shell classes
  (`CentroidResult`, `COMResult`, `EquilibriumResult`, `StabilityResult`,
  `CalculationResponse`) ready to be populated by Cycle 1+.
- **FR-016**: `routers/calculate.py` MUST expose `POST /calculate` returning
  `{ "success": true, "data": {} }`. The `services/` folder MUST NOT yet exist —
  imports from it are forbidden.
- **FR-017**: `routers/export.py` MUST expose `POST /export/pdf` returning
  `{ "success": true, "data": { "message": "stub" } }`.
- **FR-018**: System MUST expose `GET /health` returning `{ "status": "ok" }`.
- **FR-019**: `backend/render.yaml` MUST contain exactly the following content (paths
  assume Render's working directory is the `backend/` subdirectory of the repo):

  ```yaml
  services:
    - type: web
      name: statics-api
      env: python
      buildCommand: pip install -r requirements.txt
      startCommand: uvicorn main:app --host 0.0.0.0 --port $PORT
  ```

  No additional fields (autoDeploy, healthCheckPath, envVars) are configured in
  Cycle 0; later cycles MAY extend this file but MUST NOT loosen the
  exact-pin/`==` policy (FR-011) or wildcard CORS rule (FR-013).

### Functional Requirements — Frontend Config

- **FR-020**: Frontend MUST be initialized with `npx create-next-app@14.1.0 frontend
  --typescript --tailwind --app --no-src-dir`.
- **FR-021**: TypeScript strict mode MUST be enabled and `any` MUST NOT appear in any
  hand-written `.ts`/`.tsx` file.
- **FR-022**: `tailwind.config.ts` MUST extend `colors` with the full token set:
  `bg.primary` `#0d0d1a`, `bg.secondary`, `bg.card`, `bg.hover`,
  `accent.{blue,cyan,orange,green,red,purple,yellow}`,
  `text.{primary,secondary,muted}`, `border`.
- **FR-023**: `tailwind.config.ts` MUST extend `fontFamily` with `Inter` (sans) and
  `JetBrains Mono` (mono).
- **FR-024**: `tailwind.config.ts` MUST extend `boxShadow` with `glow`, `glow-cyan`,
  `glow-orange` and `animation`/`keyframes` with `pulse-slow`, `float`, `spin-slow`.
- **FR-025**: `tailwind.config.ts` `content` array MUST include `./components/**/*.tsx`
  and `./app/**/*.tsx`.
- **FR-026**: `next.config.ts` MUST exist and contain a `// TODO: enable WASM and
  dynamic AnnotatedDiagram import in Cycle 4` comment.
- **FR-027**: `frontend/.env.local` MUST exist locally and MUST be gitignored.
  `frontend/.env.example` MUST be committed and MUST contain exactly these two lines
  (and only these two lines, terminated with a single trailing newline):

  ```
  NEXT_PUBLIC_API_URL=http://localhost:8000
  GEMINI_API_KEY=get_from_aistudio.google.com
  ```

  The literal string `get_from_aistudio.google.com` is the placeholder — it MUST NOT
  be a real key, and any committed file containing a value matching the regex
  `^GEMINI_API_KEY=[A-Za-z0-9_\-]{20,}$` outside `.env.example` is a constitution
  violation per FR-005 / Story 4 / SC-008.

### Functional Requirements — Frontend Library

- **FR-030**: `lib/constants.ts` MUST export `DEFAULT_BIN` containing exactly these
  8 fields and values (units shown for reference; the literal value carries no unit):

  | field                | value | unit                |
  |----------------------|-------|---------------------|
  | `outerDiameterTop`   | 610   | mm                  |
  | `innerDiameterTop`   | 572   | mm                  |
  | `bottomDiameter`     | 550   | mm                  |
  | `height`             | 850   | mm                  |
  | `wallThickness`      | 5.5   | mm                  |
  | `baseThickness`      | 6.5   | mm                  |
  | `inclination`        | 22    | degrees             |
  | `density`            | 955   | kg/m³ (HDPE Plastic)|

  **Material mirroring rule**: `density` mirrors the currently-selected
  `MATERIAL_PRESETS` entry for the bin. When the user changes the bin material via the
  UI, the store action MUST write the preset's `density` into `binInputs.density`.
  When the selected preset is `Custom`, `binInputs.density` becomes user-editable and
  is NOT overwritten by preset selection until a non-`Custom` preset is chosen again.

- **FR-031**: `lib/constants.ts` MUST export `DEFAULT_POLE` containing exactly these
  6 fields:

  | field           | value | unit                              |
  |-----------------|-------|-----------------------------------|
  | `height`        | 1100  | mm                                |
  | `width`         | 90    | mm                                |
  | `depth`         | 90    | mm                                |
  | `pivotHeight`   | 650   | mm                                |
  | `bracThickness` | 45    | mm                                |
  | `density`       | 550   | kg/m³ (Pressure-Treated Timber)   |

  **Material mirroring rule**: `density` mirrors the currently-selected
  `MATERIAL_PRESETS` entry for the pole, by the same rule as `DEFAULT_BIN`. The field
  name is `bracThickness` (not `braceThick` or `braceThickness`); this exact spelling
  MUST appear in `DEFAULT_POLE`, the `PoleInput` Pydantic model, the `PoleInput`
  TypeScript interface, and any Zustand action.

  And `DEFAULT_LOADING` containing exactly:

  | field          | value | unit  |
  |----------------|-------|-------|
  | `trashMassKg`  | 25    | kg    |
  | `gravity`      | 9.81  | m/s²  |

- **FR-032**: `lib/constants.ts` MUST export `MATERIAL_PRESETS` as a record keyed by
  display name containing exactly these 6 entries with these densities (kg/m³):

  | name                          | density |
  |-------------------------------|---------|
  | `HDPE Plastic`                | 955     |
  | `Mild Steel`                  | 7850    |
  | `Aluminum`                    | 2700    |
  | `Pressure-Treated Timber`     | 550     |
  | `Cast Iron`                   | 7200    |
  | `Custom`                      | 0       |

  Density values MUST be exact integers/decimals as listed; no ranges, no rounding.
- **FR-033**: `lib/types.ts` MUST scaffold every interface name referenced elsewhere
  in this cycle. Empty body `{}` is acceptable; later cycles fill the fields.
- **FR-034**: `lib/api.ts` MUST export an Axios instance whose `baseURL` is read from
  `process.env.NEXT_PUBLIC_API_URL`. Raw `fetch` MUST NOT appear in frontend code.
- **FR-035**: `lib/api.ts` MUST export `calculateAll(bin, pole, loading)` typed against
  the request and response interfaces and posting to `/calculate`.
- **FR-036**: `lib/store.ts` MUST define a Zustand v4 store with slices `binInputs`,
  `poleInputs`, `loadingInputs` (initialized from `DEFAULT_*`), `results: null`, and UI
  state `viewMode`, `activeTab`, `isARActive`, `isComparisonMode`, `isGeminiOpen`.
- **FR-037**: `lib/store.ts` MUST declare every action signature with a typed empty
  body `() => {}`; later cycles implement them. State mutations outside the store
  are forbidden.

### Functional Requirements — Frontend Components

- **FR-040**: `app/globals.css` MUST contain Tailwind directives and apply
  `bg-bg-primary` to the `html` element (not inline styles, not CSS variables).
- **FR-041**: `app/layout.tsx` MUST load Inter and JetBrains Mono via Google Fonts,
  apply the dark root shell, and set page metadata.
- **FR-042**: `app/page.tsx` MUST render a 3-panel desktop grid (Input | Visualization
  | Results) where each panel is currently a placeholder `<div>`.
- **FR-043**: `components/layout/Navbar.tsx` MUST render the logo, course label, and
  all action buttons as static (non-functional) markup using named export.
- **FR-044**: `components/layout/Footer.tsx` MUST render group member names and course
  info as static markup using named export.
- **FR-045**: `app/api/gemini/route.ts` MUST export a stub `POST` handler returning
  `{ "reply": "stub" }`. The handler MUST NOT read `GEMINI_API_KEY` yet but MUST be
  positioned such that a future implementation can read it server-side only.

### Functional Requirements — Integration

- **FR-050**: A temporary smoke-test must verify that the running frontend can call
  `calculateAll()` against the running backend and observe the stub envelope in the
  browser network tab; the temporary trigger MUST be removed before commit.

### Out of Scope (this cycle)

- No `services/` folder; no calculation logic; no NumPy.
- No diagram components; no `AnnotatedDiagram`, `CentroidMarker`, `CoMMarker`,
  `ForceVectorLayer`, `DimensionLayer`, or `FBDLayer`; no `components/visualization/`
  folder; no `lib/dwgCoordinates.ts`; no `/public/diagrams/` assets. (All belong to
  Cycle 4 per Build Order step 8 — see constitution v2.0.0 Principle V and ADR 0001.)
  Three.js, `@react-three/fiber`, `@react-three/drei`, `@react-spring/three`, and
  `@types/three` MUST NOT appear in `package.json` (forbidden by constitution v2.0.0).
- No `ResultsPanel`, `InputPanel`, or other feature components beyond layout primitives.
- No Framer Motion animations.
- No real Gemini API calls; route handler is stub-only.
- No PDF generation, AR view, share URL logic, or comparison mode.

### Key Entities

- **CalculationRequest**: input envelope sent to `/calculate`. Contains
  `bin: BinInput`, `pole: PoleInput`, `loading: LoadingInput`. All numeric units in
  millimeters/kilograms/Newtons per constitution.
- **CalculationResponse**: response envelope from `/calculate`. Shape
  `{ success: bool, data: { centroid, com, equilibrium, stability } | {} }` — empty
  data object during Cycle 0; populated in later cycles.
- **Zustand Store**: in-memory client state container. Slices:
  `binInputs`, `poleInputs`, `loadingInputs`, `results`, plus UI state. Single source
  of truth per constitution.
- **Material Preset**: `{ name, density }` record used to populate bin/pole material
  pickers. Six fixed entries.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: `GET localhost:8000/health` returns `{ "status": "ok" }` in under 200 ms
  on the developer laptop used for verification.
- **SC-002**: `POST localhost:8000/calculate` with the spec's default-input payload
  returns `{ "success": true, "data": {} }` in under 500 ms.
- **SC-003**: `localhost:3000` renders the dark 3-panel layout within 3 seconds of
  navigation, with zero browser-console errors and zero warnings.
- **SC-004**: `npx tsc --noEmit` exits with code 0.
- **SC-005**: `npm run lint` exits with code 0.
- **SC-006**: `npm run build` exits with code 0 and produces a `.next/` directory.
- **SC-007**: Backend startup time (`uvicorn main:app`) is under 5 seconds.
- **SC-008**: `git grep "GEMINI_API_KEY" --include="*.ts" --include="*.py"` returns
  matches only inside `.env.example` — no leaks elsewhere.
- **SC-009**: All 6 material presets present in `lib/constants.ts` with densities
  matching the spec exactly.
- **SC-010**: `DEFAULT_BIN` contains exactly the 8 fields and values listed in FR-030
  (verified by deep-equal against the FR-030 table), `DEFAULT_POLE` contains exactly
  the 6 fields and values from FR-031 (including the spelling `bracThickness` — `grep
  "braceThick" frontend/` returns zero matches), and `DEFAULT_LOADING` contains
  exactly the 2 fields from FR-031.
- **SC-011**: A page element styled `class="bg-bg-primary"` resolves to background
  `#0d0d1a` and `class="text-accent-cyan"` resolves to color `#00d4ff` in DevTools.
- **SC-012**: Frontend successfully receives the stub `POST /calculate` response
  visible in the browser network tab during the integration smoke test.
- **SC-013**: `CLAUDE.md` current-phase heading reads "Cycle 1 — Centroid Calculation"
  before the cycle is closed.
- **SC-014**: Zero `⚠️ CONSTITUTION VIOLATION` flags raised across the cycle's commits.
- **SC-015**: Each phase produced exactly one commit using the
  `type(scope): description` convention from the constitution.
- **SC-016**: `.specify/memory/constitution.md` exists and is non-empty
  (`test -s .specify/memory/constitution.md` exits 0). Covers FR-002.
- **SC-017**: `.mcp.json` exists at the project root, parses as valid JSON, and contains
  top-level keys for both a filesystem MCP server and a github MCP server. Covers FR-005.
- **SC-018**: `frontend/tsconfig.json` has `"strict": true` in `compilerOptions`
  (`jq -e '.compilerOptions.strict == true' frontend/tsconfig.json` exits 0). Covers
  FR-021.
- **SC-019**: `POST /calculate` with a payload that violates a Pydantic `ge`/`le` bound
  (e.g. `bin.height = -1`) returns HTTP 422 with a Pydantic validation-error body —
  not 200 and not 500. Covers FR-014 acceptance scenario 3 of US1.
