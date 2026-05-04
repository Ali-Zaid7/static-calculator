# Implementation Plan: Cycle 0 — Foundation & Scaffolding

**Branch**: `main` (post-init; pre-init was `001-cycle-0-foundation`) | **Date**: 2026-05-04 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `specs/001-cycle-0-foundation/spec.md`
**Constitution**: v2.0.0 — see `.specify/memory/constitution.md`
**ADRs**: [0001](../../history/adr/0001-replace-3d-visualization-with-svg-diagram.md) — replace 3D visualization with annotated SVG diagram

## Summary

Cycle 0 establishes the foundation for the Statics Calculator: a working backend stub
(`POST /calculate` returning `{ success: true, data: {} }`, `GET /health` returning
`{ status: "ok" }`), a frontend shell with the locked stack wired (Next.js 14.1.0 +
Tailwind v3 + Zustand v4 + Axios + Framer Motion), and the contract surfaces
(Pydantic models, TypeScript types, env templates, deploy config) that make Cycles 1+
parallelizable.

Technical approach: four sequential phases delivering one commit each, with explicit
parallel-safe markers between independent phases. No calculation logic, no SVG
diagram, no 3D — those are deferred to later cycles per the constitution's mandatory
build order.

## Technical Context

**Language/Version**: Python 3.12 or 3.13 (3.13 currently installed); Node.js ≥ 18.17.0 (v24.12.0 currently installed); TypeScript strict
**Primary Dependencies**: FastAPI, Pydantic v2 (`==2.5.3`), Uvicorn (backend); Next.js (`14.1.0` exact), React 18, Tailwind v3, Zustand v4, Axios, Framer Motion (frontend)
**Storage**: N/A (no persistence in Cycle 0)
**Testing**: pytest (backend smoke); `tsc --noEmit` and `npm run lint` (frontend); `curl` for HTTP contract verification
**Target Platform**: Render (backend, Python web service); Vercel (frontend, Next.js); Chrome 120+ / Firefox 121+ / Safari 17+ for desktop
**Project Type**: Web application (separate `backend/` + `frontend/` trees in a single monorepo)
**Performance Goals**: `GET /health` < 200 ms; `POST /calculate` stub < 500 ms (verification baseline per Glossary)
**Constraints**: SI units (mm/kg/N) over the API; envelope `{ success, data | error }` for every route; CORS = `["http://localhost:3000"]` exactly (no wildcard); secrets never in client bundle
**Scale/Scope**: 1 developer, 4 phases, ≤ 4 commits, ≤ 1 day of focused work; ~50 functional requirements (FR-001…FR-050) and 19 success criteria (SC-001…SC-019) to satisfy

## Constitution Check

*GATE: Must pass before Phase 0. Re-check after each phase exits.*

| Principle | Cycle 0 Application | Status |
|-----------|---------------------|--------|
| **I. Modular-First Build Order** | No services touched in Cycle 0; backend stub returns `{}` with zero calculation | ✅ Compliant |
| **II. Bottom-Up Frontend Composition** | Cycle 0 creates layout primitives only; no atoms/sections/panels yet | ✅ Compliant (deferred) |
| **III. Single-Source State & Calculation Boundary** | Zustand store skeleton wired in PHASE-2; calculation lives in backend (stub) | ✅ Compliant |
| **IV. Strict Type & Contract Discipline (NON-NEGOTIABLE)** | TS strict; `any` forbidden; Pydantic `ge`/`le` on every numeric field; `lib/types.ts` is sole interface home; envelope shape enforced | ✅ Compliant — verified by SC-006, SC-018, FR-014, FR-021 |
| **V. Annotated Diagram Containment** | No diagram code, no `components/visualization/`, no `three`/`@react-three/*` packages — all forbidden in Cycle 0 | ✅ Compliant — verified by spec out-of-scope clause |
| **VI. Security & Secret Boundary (NON-NEGOTIABLE)** | `.env.example` committed with placeholder; `.env.local` gitignored; CORS pinned to localhost; `git grep GEMINI_API_KEY` returns only `.env.example` | ✅ Compliant — verified by SC-008, FR-013, FR-027 |
| **VII. Spec-Driven Workflow Discipline** | All FRs sourced from spec; commits follow `type(scope): description`; constitution v2.0.0 + ADR 0001 in place | ✅ Compliant |

**Constitution Check Result**: ✅ PASS — no violations, no complexity-tracking entries needed.

## Phases

### PHASE-0 — Repository Tooling & Hygiene

**Covers**: FR-001, FR-001b, FR-002, FR-003, FR-004, FR-005, FR-006, FR-007, FR-008, FR-009.

**Goal**: Repository is hygienic and self-documenting before any code is written.

**Entry conditions**:
- Constitution v2.0.0 present at `.specify/memory/constitution.md`.
- ADR 0001 present at `history/adr/0001-replace-3d-visualization-with-svg-diagram.md`.
- Spec at `specs/001-cycle-0-foundation/spec.md` aligned with constitution v2.0.0 (no Three.js / R3F).
- Working tree clean (`git status` empty).
- `node --version` ≥ 18.17.0; `python --version` is 3.12.x or 3.13.x.

**Exit conditions**:
- `backend/`, `frontend/` (empty placeholder), `docs/` directory tree exists at repo root.
- Root `main.py`, `pyproject.toml`, `uv.lock`, `.python-version`, `.venv/` removed or gitignored per FR-001b.
- `.gitignore` covers `.env*`, `__pycache__/`, `.next/`, `node_modules/`, `*.wasm`, `.venv/`, `.python-version`, `pyproject.toml`, `uv.lock`.
- `.specify/memory/constitution.md` exists (already true — verify only).
- `.mcp.json` valid JSON with filesystem + github server entries (FR-005).
- `CLAUDE.md` heading reads "Cycle 0 — Foundation & Scaffolding".
- Single commit: `chore(repo): phase-0 repository tooling and hygiene`.

**Verification**:
- `test -d backend && test -d frontend && test -d docs` returns 0.
- `test -f main.py && exit 1 || exit 0` (root main.py absent or moved).
- `test -f pyproject.toml && exit 1 || exit 0` (uv leftovers absent or gitignored).
- `jq . .mcp.json > /dev/null` exits 0.
- `grep -c "Cycle 0" CLAUDE.md` ≥ 1.
- Verifies SC-001, SC-002, SC-016, SC-017.

**Rollback**: `git revert HEAD` restores prior tree (no system-level state touched).

**Parallel-safety**: This phase is **NOT** parallel-safe with PHASE-1 or PHASE-2 — both depend on the directory tree this phase creates.

---

### PHASE-1 — Backend Scaffold (FastAPI + Pydantic Stub)

**Covers**: FR-010, FR-011, FR-012, FR-013, FR-014, FR-015, FR-016, FR-017, FR-018, FR-019.

**Goal**: A FastAPI server runs on `localhost:8000`, answers `GET /health` and `POST /calculate` with the spec-mandated payloads, and ships a Render-deployable manifest.

**Entry conditions**:
- PHASE-0 exited.
- `backend/` directory exists.
- Python interpreter resolves to 3.12.x or 3.13.x.

**Exit conditions**:
- `backend/main.py` boots a FastAPI app via `uvicorn main:app --reload`.
- `backend/requirements.txt` exists; every line uses `==`; includes `fastapi`, `pydantic==2.5.3`, `uvicorn`, `numpy`, plus their pinned transitive deps.
- `backend/models/input_models.py` defines `BinInput`, `PoleInput`, `LoadingInput`, `CalculationRequest` — every numeric field has `Field(..., ge=..., le=...)`. Field set mirrors FR-030/031 exactly (`BinInput`: 8 fields incl. `density`; `PoleInput`: 6 fields incl. `density` and the spelling `bracThickness`; `LoadingInput`: `trashMassKg`, `gravity`).
- `backend/models/output_models.py` defines empty result-shell classes: `CentroidResult`, `COMResult`, `EquilibriumResult`, `StabilityResult`, `CalculationResponse`.
- `backend/routers/calculate.py` exposes `POST /calculate` returning the envelope `{ "success": true, "data": {} }`.
- `backend/routers/health.py` (or inline) exposes `GET /health` returning `{ "status": "ok" }`.
- CORS middleware allows exactly `["http://localhost:3000"]`; wildcard absent.
- `backend/render.yaml` matches the exact YAML in spec FR-019 (start command `uvicorn main:app --host 0.0.0.0 --port $PORT`).
- Single commit: `feat(backend): phase-1 fastapi stub with pydantic input contract`.

**Verification**:
- `cd backend && uvicorn main:app --port 8000 &` then:
  - `curl -fsS localhost:8000/health` returns `{"status":"ok"}` in < 200 ms.
  - `curl -fsS -X POST localhost:8000/calculate -H "Content-Type: application/json" -d @../specs/001-cycle-0-foundation/default_inputs.json` returns `{"success":true,"data":{}}` in < 500 ms.
  - `curl -fsS -X POST localhost:8000/calculate -d '{"bin":{"height":-1,...}}'` returns HTTP 422 (not 500).
- `grep -E '"\\*"|allow_origins=\\["\\*"\\]' backend/` returns no matches.
- `grep -c "==" backend/requirements.txt` equals total line count (every line pinned).
- `python -c "from backend.models.input_models import PoleInput; print(PoleInput.model_fields['bracThickness'])"` succeeds (spelling decree).
- Verifies SC-001, SC-002, SC-003, SC-007, SC-019.

**Rollback**: `git revert <PHASE-1 sha>` removes `backend/` skeleton; PHASE-0's directory placeholder remains.

**Parallel-safety**: PHASE-1 is **PARALLEL-SAFE with PHASE-2** (frontend scaffold). The two phases share no files and no runtime state. Implementation MAY proceed concurrently in two subagent contexts. Integration smoke (PHASE-3) depends on both.

---

### PHASE-2 — Frontend Scaffold (Next.js 14.1.0 + Tailwind + Zustand)

**Covers**: FR-020, FR-021, FR-022, FR-023, FR-024, FR-025, FR-026, FR-027, FR-028, FR-029, FR-030, FR-031, FR-032, FR-033, FR-034, FR-035, FR-036, FR-037, FR-038, FR-039.

**Goal**: A Next.js 14.1.0 application boots on `localhost:3000`, the locked stack is fully wired (Tailwind theme tokens, Zustand store skeleton, Axios `lib/api.ts` typed client, framer-motion installed), and shared constants/types are committed.

**Entry conditions**:
- PHASE-0 exited.
- `frontend/` placeholder directory exists.
- Node.js ≥ 18.17.0 resolves.

**Exit conditions**:
- `frontend/` initialized via `npx create-next-app@14.1.0 frontend --typescript --tailwind --app --no-src-dir`.
- `frontend/package.json` pins `next@14.1.0`, `react@18.x` exact, `tailwindcss@3.x` exact, `zustand@4.x` exact, `axios` exact, `framer-motion` exact, `@types/three` ABSENT, `three` ABSENT, `@react-three/fiber` ABSENT, `@react-three/drei` ABSENT, `@react-spring/three` ABSENT.
- `frontend/tsconfig.json` has `compilerOptions.strict === true`.
- `frontend/tailwind.config.ts` extends `colors`, `fontFamily`, `boxShadow`, `animation`, `keyframes` per FR-022/023/024 with the bg/accent/text token tree.
- `frontend/lib/types.ts` declares `BinInput`, `PoleInput`, `LoadingInput`, `CalculationContext`, `CalculationResponse` — no inline interfaces anywhere else; no `any`.
- `frontend/lib/constants.ts` exports `DEFAULT_BIN` (8 fields per FR-030), `DEFAULT_POLE` (6 fields incl. `bracThickness` per FR-031), `DEFAULT_LOADING` (`trashMassKg: 25`, `gravity: 9.81`), and `MATERIAL_PRESETS` array of 6 entries with exact densities (HDPE 955, Steel 7850, Aluminum 2700, Pressure-Treated Timber 550, Cast Iron 7200, Custom 0).
- `frontend/store/useStatics.ts` declares a Zustand v4 store with `binInputs`, `poleInputs`, `loadingInputs`, `selectedBinMaterial`, `selectedPoleMaterial`, plus actions `updateBin`, `updatePole`, `updateLoading`, `selectBinMaterial`, `selectPoleMaterial`. Material-mirroring rule applied: selecting a non-`Custom` preset writes preset density into `binInputs.density` / `poleInputs.density`; `Custom` leaves density user-editable. Spelling `bracThickness` propagated through every action.
- `frontend/lib/api.ts` exports a typed Axios instance pointing at `process.env.NEXT_PUBLIC_API_URL` and a `calculateAll(req: CalculationRequest): Promise<CalculationResponse>` function. No raw `fetch` anywhere in `frontend/`.
- `frontend/.env.example` exists and contains exactly the two lines from FR-027 (`NEXT_PUBLIC_API_URL=http://localhost:8000`, `GEMINI_API_KEY=get_from_aistudio.google.com`).
- `frontend/.env.local` gitignored (covered by root `.gitignore`).
- `frontend/next.config.ts` contains `// TODO: enable WASM and dynamic AnnotatedDiagram import in Cycle 4` comment (FR-026 post-pivot).
- Single commit: `feat(frontend): phase-2 nextjs scaffold with locked stack and store skeleton`.

**Verification**:
- `cd frontend && npm run build` exits 0.
- `cd frontend && npx tsc --noEmit` exits 0 with zero errors.
- `cd frontend && npm run lint` exits 0.
- `jq -e '.compilerOptions.strict == true' frontend/tsconfig.json` exits 0.
- `jq -e '.dependencies | (has("three") or has("@react-three/fiber") or has("@react-three/drei") or has("@react-spring/three") or has("@types/three"))' frontend/package.json` exits 1 (none present).
- `grep -R "braceThick" frontend/` returns 0 matches.
- `grep -R ":\\s*any" frontend/ --include="*.ts" --include="*.tsx" | grep -v node_modules` returns 0 matches.
- `grep -R "fetch(" frontend/ --include="*.ts" --include="*.tsx" | grep -v node_modules | grep -v lib/api.ts` returns 0 matches.
- `grep -R "GEMINI_API_KEY" frontend/ | grep -v .env.example` returns 0 matches.
- Verifies SC-004, SC-005, SC-006, SC-008, SC-009, SC-010, SC-011, SC-018.

**Rollback**: `git revert <PHASE-2 sha>` removes `frontend/` content; PHASE-0's placeholder remains.

**Parallel-safety**: PHASE-2 is **PARALLEL-SAFE with PHASE-1**. The two phases touch disjoint trees (`backend/` vs `frontend/`) and share no runtime dependencies until PHASE-3.

---

### PHASE-3 — Integration Smoke Test

**Covers**: FR-040, FR-041, FR-042, FR-043, FR-044, FR-045, FR-046, FR-047, FR-048, FR-049, FR-050.

**Goal**: A live `frontend → backend` round-trip succeeds locally with the default inputs, proving the contract is wired end-to-end.

**Entry conditions**:
- PHASE-1 exited (backend boots, returns spec-mandated envelope).
- PHASE-2 exited (frontend builds, `lib/api.ts` typed, store skeleton wired).
- Working tree clean.

**Exit conditions**:
- A temporary debug trigger (button or `useEffect`) is added to the frontend's home page that calls `calculateAll(buildDefaultRequest())` on mount or click.
- `backend` (port 8000) and `frontend` (port 3000) run concurrently. Browser DevTools network tab shows `POST localhost:8000/calculate` returning `{"success":true,"data":{}}` with no CORS errors.
- The temporary debug trigger is removed before the phase commit; only the contract surface remains in the diff.
- Single commit: `feat(integration): phase-3 frontend↔backend smoke test passing`.

**Verification**:
- Manual: open Chrome DevTools, network tab, observe successful round-trip.
- `grep -R "calculateAll" frontend/app/` may return 0 matches after debug-trigger removal — only `lib/api.ts` and `store/` should reference `calculateAll` post-commit.
- Verifies SC-012, SC-013, SC-014, SC-015.

**Rollback**: `git revert <PHASE-3 sha>` cleanly removes the smoke-test wiring.

**Parallel-safety**: PHASE-3 depends on **both** PHASE-1 and PHASE-2; not parallel-safe with anything else in Cycle 0.

## Dependency Graph

```text
        ┌──────────────────────────────────────────┐
        │  PHASE-0 — Repository tooling & hygiene  │
        │  Out: backend/, frontend/, docs/, gitignore, .mcp.json, CLAUDE.md │
        └──────────────────────────────────────────┘
                              │
                ┌─────────────┴─────────────┐
                │                           │
                ▼                           ▼
   ┌───────────────────────┐    ┌──────────────────────────────────┐
   │ PHASE-1 — Backend     │    │ PHASE-2 — Frontend scaffold      │
   │ FastAPI + Pydantic    │    │ Next.js 14.1.0 + Tailwind +      │
   │ stub                  │    │ Zustand + Axios + framer-motion  │
   │  ⤳ PARALLEL-SAFE ⟷    │    │  ⤳ PARALLEL-SAFE ⟷               │
   └───────────┬───────────┘    └──────────────┬───────────────────┘
               │                                │
               └────────────────┬───────────────┘
                                ▼
            ┌───────────────────────────────────────┐
            │ PHASE-3 — Integration smoke test       │
            │ Live frontend → backend round-trip     │
            └───────────────────────────────────────┘
```

## Rollback Map

| Phase | Rollback Command | What it undoes | Side effects |
|-------|------------------|----------------|--------------|
| PHASE-0 | `git revert <PHASE-0 sha>` | Restores tree to pre-init state (re-creates root `main.py` etc.) | None — no services running, no shared state |
| PHASE-1 | `git revert <PHASE-1 sha>` | Removes `backend/` content; PHASE-0 placeholder remains | If uvicorn still running, kill it (`pkill -f uvicorn`) |
| PHASE-2 | `git revert <PHASE-2 sha>` | Removes `frontend/` content; PHASE-0 placeholder remains | Drop any running `next dev` (`pkill -f "next dev"`); `node_modules/` is gitignored — leave or `rm -rf` |
| PHASE-3 | `git revert <PHASE-3 sha>` | Removes the temporary integration wiring | None — debug trigger was already removed before commit |

If both PHASE-1 and PHASE-2 must be reverted, `git revert` them in reverse commit order; the working tree returns to PHASE-0's exit state.

## Project Structure

### Documentation (this feature)

```text
specs/001-cycle-0-foundation/
├── spec.md                  # Feature specification (committed)
├── plan.md                  # This file
├── tasks.md                 # /sp.tasks output (next)
├── checklists/
│   └── requirements.md      # Spec-quality checklist (committed)
└── default_inputs.json      # PHASE-1 verification fixture (created in PHASE-1)
```

### Source Code (repository root, post-Cycle-0)

```text
backend/                              # PHASE-1
├── main.py                           # FastAPI app entry
├── requirements.txt                  # pinned ==
├── render.yaml                       # exact YAML per FR-019
├── models/
│   ├── input_models.py               # BinInput, PoleInput, LoadingInput, CalculationRequest
│   └── output_models.py              # CentroidResult, COMResult, EquilibriumResult, StabilityResult, CalculationResponse
└── routers/
    ├── calculate.py                  # POST /calculate stub
    └── health.py                     # GET /health

frontend/                             # PHASE-2
├── app/
│   ├── layout.tsx
│   └── page.tsx                      # layout primitives only
├── components/                       # empty in Cycle 0; visualization/ MUST NOT exist
├── lib/
│   ├── api.ts                        # typed Axios client
│   ├── constants.ts                  # DEFAULT_BIN, DEFAULT_POLE, DEFAULT_LOADING, MATERIAL_PRESETS
│   └── types.ts                      # all interfaces — sole home
├── store/
│   └── useStatics.ts                 # Zustand v4 store skeleton
├── tailwind.config.ts                # extended theme tokens
├── tsconfig.json                     # strict: true
├── next.config.ts                    # AnnotatedDiagram TODO comment
├── package.json                      # exact pins; no three/R3F
├── .env.example                      # exact 2 lines per FR-027
└── .env.local                        # gitignored

docs/                                 # exists pre-Cycle-0
├── prior-commits-recreated.md        # repo-init record
└── prompts/
    ├── README.md
    ├── sp-task-cycle-0.md            # session-start prompt
    ├── subagent-template.md          # subagent context template
    └── readiness-gate.md             # 6-gate checklist

CLAUDE.md                             # current cycle heading
.gitignore                            # already in place
.mcp.json                             # PHASE-0 deliverable
.specify/memory/constitution.md       # v2.0.0
history/adr/0001-replace-3d-visualization-with-svg-diagram.md
history/prompts/                      # PHRs per session
```

**Structure Decision**: Web application with disjoint `backend/` and `frontend/` trees in a single monorepo. This matches the constitution's "File, Folder, and API Contract Rules" section verbatim and supports the parallel-safety contract between PHASE-1 and PHASE-2.

## Complexity Tracking

No constitution violations. No deviations from the mandatory build order. Three.js
removal at the constitution level (v2.0.0) was processed via ADR 0001 outside this
plan; nothing in Cycle 0 itself requires complexity justification.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| _none_ | _n/a_ | _n/a_ |

## FR → Phase Coverage Matrix

| FR | Phase | FR | Phase | FR | Phase | FR | Phase | FR | Phase |
|----|-------|----|-------|----|-------|----|-------|----|-------|
| FR-001 | 0 | FR-001b | 0 | FR-002 | 0 | FR-003 | 0 | FR-004 | 0 |
| FR-005 | 0 | FR-006 | 0 | FR-007 | 0 | FR-008 | 0 | FR-009 | 0 |
| FR-010 | 1 | FR-011 | 1 | FR-012 | 1 | FR-013 | 1 | FR-014 | 1 |
| FR-015 | 1 | FR-016 | 1 | FR-017 | 1 | FR-018 | 1 | FR-019 | 1 |
| FR-020 | 2 | FR-021 | 2 | FR-022 | 2 | FR-023 | 2 | FR-024 | 2 |
| FR-025 | 2 | FR-026 | 2 | FR-027 | 2 | FR-028 | 2 | FR-029 | 2 |
| FR-030 | 2 | FR-031 | 2 | FR-032 | 2 | FR-033 | 2 | FR-034 | 2 |
| FR-035 | 2 | FR-036 | 2 | FR-037 | 2 | FR-038 | 2 | FR-039 | 2 |
| FR-040 | 3 | FR-041 | 3 | FR-042 | 3 | FR-043 | 3 | FR-044 | 3 |
| FR-045 | 3 | FR-046 | 3 | FR-047 | 3 | FR-048 | 3 | FR-049 | 3 |
| FR-050 | 3 |

Coverage: 51/51 FRs mapped to a phase = **100%**.

## SC → Phase Coverage Matrix

| SC | Phase(s) verifying it |
|----|------------------------|
| SC-001 | 0, 1 |
| SC-002 | 0, 1 |
| SC-003 | 1 |
| SC-004 | 2 |
| SC-005 | 2 |
| SC-006 | 2 |
| SC-007 | 1 |
| SC-008 | 0, 2 |
| SC-009 | 2 |
| SC-010 | 2 |
| SC-011 | 2 |
| SC-012 | 3 |
| SC-013 | 3 |
| SC-014 | 3 |
| SC-015 | 3 |
| SC-016 | 0 |
| SC-017 | 0 |
| SC-018 | 2 |
| SC-019 | 1 |

Coverage: 19/19 SCs verified across the four phases.
