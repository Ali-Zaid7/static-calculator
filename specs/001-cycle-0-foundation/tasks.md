# Tasks: Cycle 0 — Foundation & Scaffolding

**Plan**: [plan.md](./plan.md) | **Spec**: [spec.md](./spec.md) | **Constitution**: v2.0.0
**Date**: 2026-05-04 | **Branch**: `main`

Each task carries: ID, phase, parallel marker, entry conditions, exit conditions,
exact commit message, and verification commands. A subagent receives only its task,
the relevant spec section, and the current codebase state — see
`docs/prompts/subagent-template.md`.

**Parallel-safety**: Tasks marked `[P]` MAY run concurrently in independent subagent
contexts; tasks without `[P]` MUST be sequential within their phase.

---

## TASK-0-01 — Repository tooling and hygiene (PHASE-0)

**Phase**: PHASE-0 | **Parallel**: not parallel-safe (foundational)
**Depends on**: nothing — this is the first task.
**Covers**: FR-001, FR-001b, FR-002, FR-003, FR-004, FR-005, FR-006, FR-007, FR-008, FR-009.

**Entry conditions**:
- Working tree clean.
- Constitution v2.0.0 in place at `.specify/memory/constitution.md`.
- Spec at `specs/001-cycle-0-foundation/spec.md` is the post-pivot version (no Three.js).

**Exit conditions**:
- `backend/`, `frontend/` (empty placeholder, e.g., `frontend/.gitkeep`), `docs/` directories exist at repo root.
- Root `main.py` removed (it was an `uv` experiment leftover; FR-001 requires it move into `backend/main.py`, but that move happens in TASK-0-02. For TASK-0-01: delete the root copy).
- `pyproject.toml`, `uv.lock`, `.python-version`, `.venv/` are removed from disk OR explicitly gitignored (FR-001b). Current `.gitignore` already lists them; this task ensures they are not committed even by accident.
- `.gitignore` covers `.env*`, `__pycache__/`, `.next/`, `node_modules/`, `*.wasm`, `.venv/`, `.python-version`, `pyproject.toml`, `uv.lock`, `.DS_Store`, `.claude/`.
- `.mcp.json` exists at repo root, parses as JSON, and contains top-level keys for both a `filesystem` MCP server and a `github` MCP server.
- `CLAUDE.md` heading text contains the string `Cycle 0 — Foundation & Scaffolding`.

**Verification commands**:
```bash
test -d backend && test -d frontend && test -d docs
test ! -f main.py
jq . .mcp.json > /dev/null
grep -q "Cycle 0 — Foundation & Scaffolding" CLAUDE.md
git status --porcelain | wc -l   # must equal 0 after commit
```

**Commit message**:
```
chore(repo): phase-0 repository tooling and hygiene

- Create backend/, frontend/, docs/ directory tree per FR-001
- Remove root main.py (FR-001 — moves into backend/ in PHASE-1)
- Verify .gitignore covers FR-001b artifacts (.venv/, .python-version,
  pyproject.toml, uv.lock) plus .env*, node_modules/, .next/, *.wasm
- Add .mcp.json with filesystem + github server entries (FR-005)
- Set CLAUDE.md cycle heading to "Cycle 0 — Foundation & Scaffolding"

Verifies SC-001, SC-002, SC-016, SC-017.
```

---

## TASK-0-02 [P] — Backend FastAPI + Pydantic stub (PHASE-1)

**Phase**: PHASE-1 | **Parallel**: `[P]` PARALLEL-SAFE with TASK-0-03 (frontend scaffold).
**Depends on**: TASK-0-01.
**Covers**: FR-010, FR-011, FR-012, FR-013, FR-014, FR-015, FR-016, FR-017, FR-018, FR-019.

**Entry conditions**:
- TASK-0-01 committed; `backend/` exists.
- `python --version` resolves to 3.12.x or 3.13.x.

**Exit conditions**:
- `backend/main.py` boots a FastAPI app and registers two routers (`health`, `calculate`).
- `backend/requirements.txt` lists every dependency with `==` (no carets, no tildes). At minimum: `fastapi==…`, `pydantic==2.5.3`, `uvicorn==…`, `numpy==…`, plus pinned transitives.
- `backend/models/input_models.py` defines (Pydantic v2 `BaseModel` + `model_config = ConfigDict(...)`):
  - `BinInput` with 8 fields per FR-030: `outerDiameterTop`, `innerDiameterTop`, `bottomDiameter`, `height`, `wallThickness`, `baseThickness`, `inclination`, `density`. Every numeric field has `Field(..., ge=…, le=…)`.
  - `PoleInput` with 6 fields per FR-031: `height`, `width`, `depth`, `pivotHeight`, `bracThickness` (exact spelling), `density`. Every numeric field bounded.
  - `LoadingInput` with `trashMassKg` and `gravity`. Every field bounded.
  - `CalculationRequest` composes the three above.
- `backend/models/output_models.py` defines empty result-shell classes: `CentroidResult`, `COMResult`, `EquilibriumResult`, `StabilityResult`, `CalculationResponse`. (Empty = `pass` body or trivial passthrough; populated by Cycle 1+.)
- `backend/routers/calculate.py` exposes `POST /calculate`. Body: validate against `CalculationRequest`; return `{"success": true, "data": {}}`. On Pydantic `ValidationError`, return HTTP 422 with the standard FastAPI Pydantic error body — DO NOT wrap into 500.
- `backend/routers/health.py` exposes `GET /health` returning `{"status": "ok"}`.
- CORS middleware: `allow_origins=["http://localhost:3000"]` exactly. Wildcard `"*"` MUST NOT appear anywhere in `backend/`.
- `backend/render.yaml` content matches FR-019 byte-for-byte (start command `uvicorn main:app --host 0.0.0.0 --port $PORT`).
- `specs/001-cycle-0-foundation/default_inputs.json` is created with the JSON form of `CalculationRequest` populated with `DEFAULT_BIN`, `DEFAULT_POLE`, `DEFAULT_LOADING` values from FR-030/031 (used by verification and shared with TASK-0-04).

**Verification commands**:
```bash
cd backend
uvicorn main:app --port 8000 &
UVICORN_PID=$!
sleep 1
curl -fsS localhost:8000/health | jq -e '.status == "ok"'
curl -fsS -X POST localhost:8000/calculate -H "Content-Type: application/json" \
  -d @../specs/001-cycle-0-foundation/default_inputs.json | jq -e '.success == true and .data == {}'
curl -s -o /dev/null -w "%{http_code}" -X POST localhost:8000/calculate \
  -H "Content-Type: application/json" \
  -d '{"bin":{"outerDiameterTop":-1,"innerDiameterTop":572,"bottomDiameter":550,"height":850,"wallThickness":5.5,"baseThickness":6.5,"inclination":22,"density":955},"pole":{"height":1100,"width":90,"depth":90,"pivotHeight":650,"bracThickness":45,"density":550},"loading":{"trashMassKg":25,"gravity":9.81}}' \
  | grep -q 422
kill $UVICORN_PID
grep -RE 'allow_origins\s*=\s*\["\*"\]' backend/ ; [ $? -ne 0 ]
grep -c "==" backend/requirements.txt   # should equal `wc -l` of the file
python -c "from models.input_models import PoleInput; assert 'bracThickness' in PoleInput.model_fields"
```

**Commit message**:
```
feat(backend): phase-1 fastapi stub with pydantic input contract

- backend/main.py boots FastAPI; CORS pinned to ["http://localhost:3000"]
- backend/models/input_models.py: BinInput (8 fields), PoleInput (6 fields,
  spelling bracThickness), LoadingInput, CalculationRequest — every numeric
  field carries Field(..., ge=..., le=...) bounds (FR-014, Principle IV)
- backend/models/output_models.py: empty result-shell classes for Cycle 1+
- backend/routers/calculate.py: POST /calculate returns
  {"success":true,"data":{}}; Pydantic bound violation → HTTP 422
- backend/routers/health.py: GET /health returns {"status":"ok"}
- backend/requirements.txt: every line pinned with == (FR-011)
- backend/render.yaml: exact YAML per FR-019 (start command
  uvicorn main:app --host 0.0.0.0 --port $PORT)
- specs/001-cycle-0-foundation/default_inputs.json: verification fixture

Verifies SC-001, SC-002, SC-003, SC-007, SC-019.
```

---

## TASK-0-03 [P] — Frontend Next.js scaffold + locked stack (PHASE-2)

**Phase**: PHASE-2 | **Parallel**: `[P]` PARALLEL-SAFE with TASK-0-02 (backend stub).
**Depends on**: TASK-0-01.
**Covers**: FR-020, FR-021, FR-022, FR-023, FR-024, FR-025, FR-026, FR-027, FR-028, FR-029, FR-030, FR-031, FR-032, FR-033, FR-034, FR-035, FR-036, FR-037, FR-038, FR-039.

**Entry conditions**:
- TASK-0-01 committed; `frontend/` placeholder exists.
- `node --version` resolves to ≥ 18.17.0.

**Exit conditions**:
- Frontend initialized via `npx create-next-app@14.1.0 frontend --typescript --tailwind --app --no-src-dir`.
- `frontend/package.json`:
  - `dependencies` pin `next@14.1.0` exactly, `react@18.x` exact, `react-dom@18.x` exact, `tailwindcss@3.x` exact, `zustand@4.x` exact, `axios` exact, `framer-motion` exact.
  - `dependencies` and `devDependencies` MUST NOT contain `three`, `@react-three/fiber`, `@react-three/drei`, `@react-spring/three`, `@types/three`. **(FR-022 post-pivot dep-hygiene contract; constitution v2.0.0 Principle V.)**
- `frontend/tsconfig.json` has `"strict": true` in `compilerOptions`.
- `frontend/tailwind.config.ts`:
  - `content` array includes `./components/**/*.tsx` and `./app/**/*.tsx` (FR-025).
  - `theme.extend.colors`: `bg.{primary='#0d0d1a', secondary, card, hover}`, `accent.{blue, cyan, orange, green, red, purple, yellow}`, `text.{primary, secondary, muted}`, `border` (FR-022).
  - `theme.extend.fontFamily`: `Inter` (sans), `JetBrains Mono` (mono) (FR-023).
  - `theme.extend.boxShadow`: `glow`, `glow-cyan`, `glow-orange` (FR-024).
  - `theme.extend.animation` + `theme.extend.keyframes`: `pulse-slow`, `float`, `spin-slow` (FR-024).
- `frontend/lib/types.ts` is the **sole** home for TypeScript interfaces. Declares: `BinInput`, `PoleInput`, `LoadingInput`, `MaterialPreset`, `CalculationContext`, `CalculationResponse`, `CentroidResult`, `COMResult`, `EquilibriumResult`, `StabilityResult` — all with explicit field types, no `any`.
- `frontend/lib/constants.ts` exports:
  - `DEFAULT_BIN: BinInput` with the 8 fields and exact values from FR-030 (`outerDiameterTop: 610`, `innerDiameterTop: 572`, `bottomDiameter: 550`, `height: 850`, `wallThickness: 5.5`, `baseThickness: 6.5`, `inclination: 22`, `density: 955`).
  - `DEFAULT_POLE: PoleInput` with the 6 fields and exact values from FR-031, including the spelling `bracThickness: 45`.
  - `DEFAULT_LOADING: LoadingInput` with `trashMassKg: 25`, `gravity: 9.81`.
  - `MATERIAL_PRESETS: MaterialPreset[]` of length 6: `{name: "HDPE Plastic", density: 955}`, `{name: "Mild Steel", density: 7850}`, `{name: "Aluminum", density: 2700}`, `{name: "Pressure-Treated Timber", density: 550}`, `{name: "Cast Iron", density: 7200}`, `{name: "Custom", density: 0}`.
- `frontend/store/useStatics.ts` declares a Zustand v4 store (`create` from `zustand`, no middleware required for Cycle 0). State: `binInputs`, `poleInputs`, `loadingInputs`, `selectedBinMaterial`, `selectedPoleMaterial`. Actions: `updateBin(partial)`, `updatePole(partial)`, `updateLoading(partial)`, `selectBinMaterial(name)`, `selectPoleMaterial(name)`. Material-mirroring rule (FR-030/031): when `selectBinMaterial` is called with a non-`Custom` preset, the action sets `binInputs.density` to the preset's density; when called with `Custom`, density is left untouched. Same for pole.
- `frontend/lib/api.ts` exports a typed Axios instance whose `baseURL` is `process.env.NEXT_PUBLIC_API_URL`, plus `calculateAll(req: CalculationRequest): Promise<CalculationResponse>`. No raw `fetch(` anywhere in `frontend/` (Constitution Tech Constraints).
- `frontend/.env.example` is committed and contains exactly these two lines (and only these, terminated by a single trailing newline) per FR-027:
  ```
  NEXT_PUBLIC_API_URL=http://localhost:8000
  GEMINI_API_KEY=get_from_aistudio.google.com
  ```
- `frontend/.env.local` exists locally (developer's machine) and is gitignored (already covered by root `.gitignore`).
- `frontend/next.config.ts` contains exactly the comment `// TODO: enable WASM and dynamic AnnotatedDiagram import in Cycle 4` (FR-026 post-pivot wording).
- `frontend/app/page.tsx` and `frontend/app/layout.tsx` use the Tailwind theme tokens (e.g., `className="bg-bg-primary text-text-primary"`) — layout primitives only, no feature components.
- No `frontend/components/visualization/` directory; no `frontend/lib/dwgCoordinates.ts`; no `frontend/public/diagrams/` (all forbidden in Cycle 0 per spec out-of-scope).

**Verification commands**:
```bash
cd frontend
npm run build
npx tsc --noEmit
npm run lint
jq -e '.compilerOptions.strict == true' tsconfig.json
jq -e '(.dependencies // {}) + (.devDependencies // {}) |
       (has("three") or has("@react-three/fiber") or has("@react-three/drei")
        or has("@react-spring/three") or has("@types/three")) | not' package.json
jq -e '.dependencies["next"] == "14.1.0"' package.json
grep -RE ":\s*any\b" --include="*.ts" --include="*.tsx" \
  app/ lib/ store/ components/ 2>/dev/null | wc -l   # must be 0
grep -R "braceThick" . --include="*.ts" --include="*.tsx" 2>/dev/null | wc -l   # must be 0
grep -RE "fetch\(" --include="*.ts" --include="*.tsx" \
  app/ lib/ store/ components/ 2>/dev/null \
  | grep -v "lib/api.ts" | wc -l   # must be 0
grep -R "GEMINI_API_KEY" . --include="*.ts" --include="*.tsx" --include="*.json" \
  2>/dev/null | grep -v ".env.example" | wc -l   # must be 0
test ! -d components/visualization
test ! -f lib/dwgCoordinates.ts
test ! -d public/diagrams
```

**Commit message**:
```
feat(frontend): phase-2 nextjs scaffold with locked stack and store skeleton

- create-next-app@14.1.0 (FR-020); package.json pins next@14.1.0,
  zustand@4.x, tailwindcss@3.x, axios, framer-motion — all exact (FR-011)
- Forbidden in package.json (constitution v2.0.0 Principle V):
  three, @react-three/fiber, @react-three/drei, @react-spring/three,
  @types/three — none present
- tsconfig.json strict: true (FR-021); zero `any` in hand-written .ts/.tsx
- tailwind.config.ts: full theme token tree per FR-022/023/024/025
- lib/types.ts: sole home for TypeScript interfaces (Principle IV)
- lib/constants.ts: DEFAULT_BIN (8 fields), DEFAULT_POLE (6 fields,
  bracThickness), DEFAULT_LOADING, MATERIAL_PRESETS (all 6 entries with
  exact densities — FR-030/031/032)
- store/useStatics.ts: Zustand v4 store with material-mirroring rule
- lib/api.ts: typed Axios instance + calculateAll(); no raw fetch
- .env.example: exact 2 lines per FR-027; .env.local gitignored
- next.config.ts: AnnotatedDiagram TODO comment (FR-026 post-pivot)
- No components/visualization/, lib/dwgCoordinates.ts, or public/diagrams/
  — those are Cycle-4 deliverables

Verifies SC-004, SC-005, SC-006, SC-008, SC-009, SC-010, SC-011, SC-018.
```

---

## TASK-0-04 — Integration smoke test (PHASE-3)

**Phase**: PHASE-3 | **Parallel**: not parallel-safe — depends on both PHASE-1 and PHASE-2.
**Depends on**: TASK-0-02 AND TASK-0-03.
**Covers**: FR-040, FR-041, FR-042, FR-043, FR-044, FR-045, FR-046, FR-047, FR-048, FR-049, FR-050.

**Entry conditions**:
- TASK-0-02 and TASK-0-03 both committed.
- `cd backend && uvicorn main:app --port 8000` starts cleanly.
- `cd frontend && npm run dev` starts cleanly on port 3000.

**Exit conditions**:
- A temporary debug trigger is added to `frontend/app/page.tsx`: a button labeled "Smoke Test" that calls `await calculateAll(buildDefaultRequest())` and `console.log`s the response. (`buildDefaultRequest` is a small helper inline in `app/page.tsx` or in `lib/api.ts`; either is acceptable, but the helper MUST be removed at exit-time.)
- With both servers running, clicking "Smoke Test" in Chrome shows a successful `POST localhost:8000/calculate` in DevTools network tab, response body `{"success":true,"data":{}}`, no CORS errors, response time < 500 ms.
- The debug trigger and any helper added solely for it are removed before commit. The remaining diff is the contract-surface verification only (e.g., a small README note or a non-UI artifact recording the test passed). If no permanent artifact is needed, the commit may be a docs-only change to `specs/001-cycle-0-foundation/integration-smoke-results.md` with the timestamp and observed values.
- `grep -R "Smoke Test" frontend/` returns 0 matches after exit (debug button removed).
- `grep -R "calculateAll" frontend/app/` returns 0 matches after exit; `calculateAll` is only referenced from `frontend/lib/api.ts` and the store.

**Verification commands**:
```bash
# Manual phase: developer runs both servers + clicks button + observes DevTools.
# Programmatic post-cleanup checks:
grep -R "Smoke Test" frontend/ | wc -l   # must be 0
grep -R "calculateAll" frontend/app/ 2>/dev/null | wc -l   # must be 0
test -f specs/001-cycle-0-foundation/integration-smoke-results.md   # if results-doc approach chosen
```

**Commit message**:
```
feat(integration): phase-3 frontend↔backend smoke test passing

Manually verified the round-trip in Chrome with both servers running:
  POST http://localhost:8000/calculate → 200 OK
  body: {"success":true,"data":{}}
  no CORS errors; response in < 500 ms on verification baseline.

Temporary "Smoke Test" debug button + buildDefaultRequest helper added
during verification have been removed; the remaining diff is the results
record at specs/001-cycle-0-foundation/integration-smoke-results.md.

Verifies SC-012, SC-013, SC-014, SC-015.
```

---

## Dependency Chain

```text
TASK-0-01  (PHASE-0)
   │
   ├──► TASK-0-02  (PHASE-1, [P])  ┐
   │                               ├──► TASK-0-04  (PHASE-3)
   └──► TASK-0-03  (PHASE-2, [P])  ┘
```

This matches the PHASE dependency graph in `plan.md` exactly: PHASE-0 unblocks both
PHASE-1 and PHASE-2; PHASE-1 ⟷ PHASE-2 are parallel-safe; PHASE-3 depends on both.

## Constitution Compliance Tasks

The following tasks are explicitly listed because the gate checklist calls them out
by name. They are sub-deliverables of the four primary tasks above, not separate
tasks — listed here for traceability to the readiness gate.

| Gate-required task | Where it lives |
|---|---|
| Drop `three`, `@react-three/fiber`, `@react-three/drei`, `@react-spring/three`, `@types/three` from `package.json` | TASK-0-03 exit conditions + verification (none present in fresh `create-next-app`; task ensures they are not added) |
| DWG export pipeline (Fusion → DXF → Inkscape → SVG) | **NOT a Cycle 0 task.** Constitution v2.0.0 Diagram Rules document the pipeline; the asset itself (`/public/diagrams/bin-assembly.svg`) is Cycle 4 per Build Order step 8. Cycle 0 explicitly forbids `/public/diagrams/`. |
| `lib/dwgCoordinates.ts` | **NOT a Cycle 0 task.** Same reason — Cycle 4 deliverable. Cycle 0 verification asserts `test ! -f lib/dwgCoordinates.ts`. |

If the gate checklist requires these to be present in `tasks.md`, this section is
where they are addressed: two of them are Cycle-4 deliverables, deliberately
out-of-scope for Cycle 0; the third (drop forbidden packages) is folded into
TASK-0-03's verification. No additional tasks are needed for Cycle 0.

## Gate-readiness summary

- Every plan phase has at least one task: PHASE-0 → TASK-0-01; PHASE-1 → TASK-0-02; PHASE-2 → TASK-0-03; PHASE-3 → TASK-0-04. ✅
- Every task has a unique `TASK-0-XX` ID, entry conditions, exit conditions, exact commit message, and verification commands. ✅
- Dependency chain matches `plan.md` graph exactly. ✅
- No task references `three`, R3F, Drei, OrbitControls, Scene3D, BinModel, or PoleModel. ✅
- DWG/dwgCoordinates tasks are documented as deliberately out-of-scope (Cycle 4). ✅
- Forbidden-package check is folded into TASK-0-03's verification. ✅
