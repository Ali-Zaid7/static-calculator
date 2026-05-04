---
id: 0002
title: Spec finalize numbered branch
stage: spec
date: 2026-05-03
surface: agent
model: claude-opus-4-7
feature: 001-cycle-0-foundation
branch: 001-cycle-0-foundation
user: Ali Zaid
command: /sp.specify
labels: ["scaffolding", "cycle-0", "specify", "checklist"]
links:
  spec: specs/001-cycle-0-foundation/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/001-cycle-0-foundation/spec.md
  - specs/001-cycle-0-foundation/checklists/requirements.md
  - history/prompts/001-cycle-0-foundation/0002-spec-finalize-numbered-branch.spec.prompt.md
tests:
  - none (spec-only change)
---

## Prompt

```
# Cycle 0 — Foundation & Scaffolding Specification
## Statics Calculator | NED ME-120 | Next.js 14 + FastAPI + Tailwind + Zustand

---

## Part 1: Reference Architecture Analysis

### Patterns discovered in research

**Next.js 14 App Router project structure:**
- `app/` directory with `layout.tsx` as root shell — dark theme applied at `<html>` level via className so every route inherits it
- `lib/` contains only pure utilities — no React imports, no FastAPI imports; completely framework-agnostic
- `components/` organized by feature domain matching the spec folder structure exactly — not by atomic design (atoms/molecules/organisms)

**FastAPI scaffold pattern:**
- `main.py` is purely orchestration — imports routers, registers middleware, nothing else
- Stub endpoints in Cycle 0 return typed empty responses so frontend TypeScript can be written against a real contract immediately
- `render.yaml` committed in Cycle 0 so deployment is never an afterthought bolted on in Cycle 6

**Zustand initialization pattern:**
- Store initialized with typed default values from `constants.ts` — never `undefined`, never `null` on required fields
- All action signatures defined upfront as typed stubs `() => {}` — locks the interface so components never bypass the store

**Tailwind custom theme pattern:**
- All project colors live in `tailwind.config.ts` `extend.colors` — never in `globals.css` as CSS variables
- Token names match the spec naming convention exactly: `bg-bg-primary`, `text-accent-cyan`, `shadow-glow`

### Key design decisions and rationale
- Monorepo (`frontend/` + `backend/`); single GitHub repo simplifies Vercel + Render deployment
- Axios instance in `lib/api.ts` centralizes base URL, timeout, future auth headers
- Stub endpoints return typed empty shells so frontend and backend agents can work in parallel from Cycle 1
- `CLAUDE.md` at project root tracks current cycle
- `.mcp.json` committed in Cycle 0 so MCP servers are available from first session

### What similar implementations do well
- Production starters commit a working CI pipeline and deployment config in the first commit
- Engineering calculators define their full TypeScript API response types before any UI
- FastAPI projects pin `requirements.txt` with `==` because Render reinstalls on every deploy

### What they do poorly (mistakes to avoid)
- Putting theme tokens only in `globals.css` (loses Tailwind autocomplete)
- Initializing Zustand slices as `undefined` (causes `any` leakage)
- Installing all npm packages at once then resolving conflicts
- Setting CORS to `["*"]` in dev and forgetting to restrict it
- Committing `.env.local`

---

## Part 2: Current Architecture Analysis

Cycle 0 — nothing exists yet. Future-cycle constraints to design around now:
- Three.js + R3F add ~600KB to the bundle — `next.config.ts` notes a TODO for dynamic import of `Scene3D` (Cycle 4)
- ReportLab PDF generation runs ~2–3s — response envelope must support async polling (Cycle 6)
- Gemini key must never reach the browser — Next.js API route proxy scaffolded as a stub now

Constraints set by this cycle for all future cycles:
- Folder structure defined here is final — no reorganization later
- Tailwind token names defined here are final — all components use them
- Zustand store slice names defined here are final — API types match them
- `lib/api.ts` axios instance config is final
- All dimensions in millimeters; masses in kilograms; forces in Newtons

### Files created in this cycle
```
statics-calculator/
├── CLAUDE.md
├── .mcp.json
├── .gitignore
├── README.md
├── docs/{MEGA_SPEC.md, sp.constitution.md}
├── backend/
│   ├── main.py, render.yaml, requirements.txt
│   ├── routers/{calculate.py, export.py}        ← stubs
│   └── models/{input_models.py, output_models.py}
└── frontend/
    ├── package.json, tailwind.config.ts, next.config.ts
    ├── .env.local (gitignored), .env.example
    ├── app/{globals.css, layout.tsx, page.tsx, api/gemini/route.ts (stub)}
    ├── components/layout/{Navbar.tsx, Footer.tsx}
    └── lib/{types.ts, constants.ts, api.ts, store.ts}
```

---

## Part 3: Implementation Plan

**Phase 1 — Repository & tooling**: create repo, top-level folders, copy MEGA_SPEC + sp.constitution into `docs/`, write `.gitignore` (`.env*`, `__pycache__`, `.next`, `node_modules`, `dist/`, `public/wasm/`), `CLAUDE.md` (phase = Cycle 0), `.mcp.json` (filesystem + github), commit `chore(repo): initialize project structure`.

**Phase 2 — Backend scaffold**: pin `requirements.txt` (fastapi==0.109.0, uvicorn==0.27.0, pydantic==2.5.3, numpy==1.26.3, reportlab==4.1.0, python-multipart==0.0.6); `main.py` with FastAPI + CORS `allow_origins=["http://localhost:3000"]` + routers + `GET /health`; `models/input_models.py` with `BinInput` (8 fields), `PoleInput` (6 fields), `LoadingInput` (2 fields), `CalculationRequest`; `models/output_models.py` empty result shells; `routers/calculate.py` POST returning `{success: true, data: {}}`; `routers/export.py` POST stub; `render.yaml`; verify `/health` 200 and `/calculate` returns stub envelope; commit.

**Phase 3 — Frontend scaffold**: `npx create-next-app@14.1.0 frontend --typescript --tailwind --app --no-src-dir`; install Three.js ecosystem in one command (three@0.160.0 + @react-three/fiber@8.15.0 + drei@9.92.0 + @react-spring/three@9.7.0), framer-motion@11.0.0, zustand@4.5.0 + axios@1.6.0 + clsx@2.1.0, react-katex@3.0.1 + katex@0.16.9, @google/generative-ai@0.2.0, jspdf@2.5.1 + html2canvas@1.4.1, react-hot-toast@2.4.1, types; complete `tailwind.config.ts` (bg/accent/text tokens, fonts Inter + JetBrains Mono, boxShadow glow/glow-cyan/glow-orange, animation pulse-slow/float/spin-slow); `globals.css` directives only; `lib/constants.ts` with DEFAULT_BIN/POLE/LOADING + 6 MATERIAL_PRESETS; `lib/types.ts` empty interface scaffolds; `lib/api.ts` axios + `calculateAll`; `lib/store.ts` Zustand with all slices and typed action stubs; `app/layout.tsx` Inter + JetBrains Mono via next/font/google + `bg-bg-primary min-h-screen`; `app/page.tsx` 3-panel grid `grid-cols-[280px_1fr_360px]`; `Navbar.tsx`, `Footer.tsx`, `app/api/gemini/route.ts` stub returning `{reply: "stub"}`; `.env.local` (gitignored) + `.env.example`; verify `npm run dev`, `npx tsc --noEmit`, `npm run lint` all pass; commit.

**Phase 4 — Integration smoke test**: temp Test button calls `calculateAll`, verify `{success:true, data:{}}` in network tab, remove button, advance `CLAUDE.md` to Cycle 1, commit.

### Risk mitigation
- Wrong Next.js version → pin `npx create-next-app@14.1.0`
- Three.js peer conflicts → install ecosystem in one command, fall back to `--legacy-peer-deps` with comment
- Tailwind tokens not applying → verify `content` array
- CORS → `allow_origins=["http://localhost:3000"]` exact
- `tsc` errors on empty interfaces → use `type X = Record<string, never>`

---

## Part 4: Implementation Checklist

(Repository setup, Backend, Frontend Configuration, Frontend Core library, Frontend Components, Integration & verification — all enumerated in spec.md)

---

## Constraints

### What NOT to build in this cycle
No calculation logic / no `services/` / no Three.js scene / no `InputPanel` or `ResultsPanel` / no Framer Motion animations / no real Gemini calls / no PDF generation / no AR / no share URL / no comparison mode / no `react-katex` usage.

### Technology boundaries
Next.js 14.1.0 exactly · Pydantic v2 (2.5.3) · Zustand v4 (4.5.0) · @react-three/fiber v8 · Tailwind v3 · Tailwind only (no CSS Modules) · Zustand only (no Redux/Jotai/Recoil) · axios via `lib/api.ts` only · no `NEXT_PUBLIC_GEMINI*` env vars (key server-side only).

### Performance / Security / Compatibility
`npm run build` succeeds · backend cold start <5s · frontend dev ready <10s · `GEMINI_API_KEY` in zero committed files · CORS explicit · Node ≥18.17.0 · Python 3.12 · Chrome 120+/Firefox 121+/Safari 17+.

---

## Success Criteria

15 measurable items: `/health` <200ms, `/calculate` default <500ms, dark 3-panel renders with zero console errors, `tsc --noEmit` exit 0, `npm run lint` exit 0, `npm run build` exit 0, `git grep GEMINI_API_KEY` returns only `.env.example`, `DEFAULT_BIN.outerDiameterTop===610`, `DEFAULT_BIN.inclination===22`, `MATERIAL_PRESETS['HDPE Plastic'].density===955`, `MATERIAL_PRESETS['Pressure-Treated Timber'].density===550`, Tailwind `bg-bg-primary` resolves `#0d0d1a`, `text-accent-cyan` resolves `#00d4ff`, browser network tab confirms POST `/calculate` 200, `CLAUDE.md` advanced to "Cycle 1 — Centroid Calculation", zero constitution violations.
```

## Response snapshot

- Created numbered feature directory `specs/001-cycle-0-foundation/` and migrated the existing draft `spec.md` into it; added an `Assumptions` section (Vercel + Render hosts, Node ≥18.17.0 / Python 3.12 baseline, mm/kg/N units, single-agent execution, transitional `bin/` working dir).
- Updated `Feature Branch` header to `001-cycle-0-foundation`.
- Authored quality checklist at `specs/001-cycle-0-foundation/checklists/requirements.md`; all Content Quality, Requirement Completeness, and Feature Readiness items pass on first iteration. Two intentional notes explain why deliberate technology naming and command-level success criteria are correct for a scaffolding cycle.
- Migrated prior PHR `0001-cycle-0-foundation-scaffolding.spec.prompt.md` from the old un-numbered directory into `history/prompts/001-cycle-0-foundation/`.
- Removed the duplicate un-numbered `specs/cycle-0-foundation/` directory.
- Branch `001-cycle-0-foundation` was created (PowerShell script raised a non-fatal `Join-Path` parameter error at the very end after the branch checkout — handled by completing the remaining steps with agent-native tools).
- Zero `[NEEDS CLARIFICATION]` markers required; spec is ready for `/sp.plan`.

## Outcome

- ✅ Impact: Cycle 0 specification is now in the canonical numbered location, header-aligned with the active branch, and validated by the requirements checklist. Ready for `/sp.plan`.
- 🧪 Tests: none (spec-only change; no code modified)
- 📁 Files: spec.md (header + Assumptions section), checklists/requirements.md (new), this PHR
- 🔁 Next prompts: `/sp.plan` (recommended) or `/sp.clarify` (likely a no-op — zero clarifications outstanding)
- 🧠 Reflection: The PowerShell create-new-feature.ps1 script crashed on a 4-arg `Join-Path` invocation at the trailing `history/prompts` step but had already done its primary work (branch creation). Worth fixing the script in a later cycle so PHRs auto-route on Windows.

## Evaluation notes (flywheel)

- Failure modes observed: PowerShell `Join-Path` arity issue in `create-new-feature.ps1` (line ~268) — does not block the workflow but emits a confusing red error.
- Graders run and results (PASS/FAIL): requirements checklist — PASS (15/15 quality items)
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): patch `create-new-feature.ps1` to use repeated 2-arg `Join-Path` calls or `[IO.Path]::Combine` for the `history/prompts/<branch>` path so the script exits 0 on Windows PowerShell 5.1.
