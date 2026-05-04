---
id: 0001
title: Cycle 0 Foundation Scaffolding
stage: spec
date: 2026-05-03
surface: agent
model: claude-opus-4-7
feature: cycle-0-foundation
branch: master
user: Ali Zaid
command: /sp.constitution
labels: ["cycle-0", "scaffolding", "nextjs", "fastapi", "tailwind", "zustand", "spec"]
links:
  spec: specs/cycle-0-foundation/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/cycle-0-foundation/spec.md
  - .specify/memory/constitution.md
  - history/prompts/cycle-0-foundation/0001-cycle-0-foundation-scaffolding.spec.prompt.md
tests:
  - none (specification + governance amendment, no executable tests)
---

## Prompt

```
# Cycle 0 — Foundation & Scaffolding Specification
## Statics Calculator | NED ME-120 | Next.js 14 + FastAPI + Tailwind + Zustand

---

## Part 1: Reference Architecture Analysis

### Patterns discovered in research

**Next.js 14 App Router project structure:**
- `app/` directory with `layout.tsx` as root shell — dark theme CSS variables
  applied at root level so every page inherits them without re-declaring
- `lib/` for pure utilities (types, constants, api client) — never import
  components from lib, never import lib from components circularly
- `components/` organized by feature domain, not by component type —
  avoids the flat 40-file `components/` dump that becomes unsearchable

**FastAPI project structure best practice:**
- `main.py` owns only app instantiation + middleware + router registration —
  zero business logic
- `routers/` own HTTP concerns only (request parsing, response shaping) —
  never call NumPy directly in a router
- `services/` own pure calculation logic — no FastAPI imports inside services
- `models/` own Pydantic schemas — imported by routers, never by services
- Stub endpoints return hardcoded zeros in Cycle 0 so frontend can integrate
  against a real HTTP contract immediately

**Zustand store scaffold pattern:**
- Define all slices and action signatures upfront with placeholder
  implementations (`() => {}`) — this locks the TypeScript interface early
  so components never import from each other to share state
- Separate input slices from result slices — inputs are user-controlled,
  results are derived from API responses

**Tailwind custom theme:**
- All custom tokens defined in `tailwind.config.ts` `extend.colors` block —
  never use arbitrary Tailwind values (`text-[#4f9cf9]`) for project colors;
  use `text-accent-blue` instead
- Custom animations declared in `extend.animation` + `extend.keyframes` —
  Framer Motion handles component animations but CSS handles ambient effects
  (pulse-slow on markers, float on the AI bubble)

### Key design decisions and rationale

- **Monorepo structure** (`frontend/` + `backend/` in one repo) — simplifies
  GitHub Actions and Vercel/Render deployment from a single repository;
  avoids cross-repo coordination for a student project of this scale
- **Axios instance in `lib/api.ts`** rather than raw fetch — centralizes
  base URL, timeout, and error interceptor in one place; all future API
  calls are one-liners
- **Zustand over React Context** for global state — avoids re-render
  cascade when a single input changes; Context would re-render the entire
  3-panel layout on every keystroke in the input panel
- **Stub endpoint in Cycle 0** — frontend and backend teams (or agents)
  can work in parallel from Cycle 1 onward because the HTTP contract is
  established and typed on day one

### What similar implementations do well

- Engineering SaaS tools (SkyCiv, ClearCalcs) establish their full API
  contract as typed stubs before any calculation logic is written — the
  frontend never has to wait for backend completion to build UI
- Next.js dashboard starters apply the dark theme at the `<html>` element
  level via a CSS class, not inline styles — enables future light/dark
  toggle without component changes
- FastAPI projects that survive growth always have `requirements.txt` locked
  with exact versions (`==`) not ranges (`>=`) — Render re-installs on every
  deploy; floating versions cause silent production breakage

### What they do poorly (mistakes to avoid)

- **Putting theme tokens in `globals.css` as CSS variables instead of
  Tailwind config** — means you lose autocomplete, can't use them in
  `tailwind.config.ts` `safelist`, and can't reference them in JS
- **Initializing Zustand with `undefined` slices** — causes TypeScript `any`
  leakage; always initialize with typed default values from `constants.ts`
- **Installing all packages then fixing peer conflicts at the end** — install
  in dependency order: React → Next.js → Tailwind → Three.js ecosystem →
  Framer Motion → Zustand → utilities; resolve conflicts immediately
- **CORS wildcard (`*`) set in Cycle 0 and never updated** — it ships to
  production as wildcard; set explicit origins from day one even in dev

---

## Part 2: Current Architecture Analysis

### Existing implementation details relevant to this feature

This is Cycle 0 — nothing exists yet. This section establishes the
baseline that all future cycles will reference.

Post-cycle, the baseline will be:
- `backend/main.py` running on port 8000
- `frontend/` running on port 3000
- One shared GitHub repository with `main` branch protected

### Pain points and limitations in current system

- None yet — but these are the known future constraints to design around
  now rather than retrofit later:
  - Three.js + React Three Fiber add ~600KB to the bundle — the Next.js
    config must enable dynamic imports for the Scene3D component from
    Cycle 4 onward; scaffold the dynamic import wrapper now as a TODO
  - ReportLab PDF generation is slow (~2–3s) — the export endpoint will
    need a loading state; design the API response envelope to support
    async status polling if needed in Cycle 6
  - Gemini API key must never be in `NEXT_PUBLIC_*` — the Next.js API
    route proxy pattern must be scaffolded correctly in Cycle 0 even if
    the route body is a stub

### Constraints imposed by existing code

None yet. This cycle sets the constraints for all future cycles:
- Folder structure defined here is final — no reorganization in later cycles
- Tailwind token names defined here are final — components will import them
- Zustand store slice names defined here are final — API types will match them
- Axios instance config defined here is final — all future calls extend it

### Files and modules that will be affected

**Created in this cycle (complete list):**

backend/
  main.py
  routers/
    calculate.py          ← stub only
    export.py             ← stub only
  models/
    input_models.py       ← full Pydantic models
    output_models.py      ← empty result shells
  requirements.txt
  render.yaml

frontend/
  app/
    layout.tsx            ← root dark theme shell
    page.tsx              ← 3-panel layout scaffold
    globals.css           ← Tailwind imports + CSS reset
    api/
      gemini/
        route.ts          ← stub: returns { reply: "stub" }
  components/
    layout/
      Navbar.tsx          ← static
      Footer.tsx          ← static
  lib/
    types.ts              ← all interfaces, empty for now
    constants.ts          ← DEFAULT_BIN, DEFAULT_POLE,
                             DEFAULT_LOADING, MATERIAL_PRESETS
    api.ts                ← axios instance + calculateAll()
    store.ts              ← full Zustand store scaffold
  tailwind.config.ts      ← complete custom theme
  next.config.ts          ← WASM support + dynamic import config
  package.json
  .env.local
  .env.example

CLAUDE.md                 ← project root
.mcp.json                 ← filesystem + github MCP servers
README.md
.gitignore

---

## Part 3: Implementation Plan

### Phase 1 — Repository & tooling (no code yet)

1. Create GitHub repository `statics-calculator`
2. Create folder structure: `backend/`, `frontend/`, `docs/`
3. Copy `MEGA_SPEC.md` and `sp.constitution.md` into `docs/`
4. Write `.gitignore` covering: `.env*`, `__pycache__`, `.next`,
   `node_modules`, `*.wasm`
5. Write `CLAUDE.md` with current phase set to "Cycle 0"
6. Write `.mcp.json` with filesystem + github servers
7. Initial commit: `chore(repo): initialize project structure`

### Phase 2 — Backend scaffold

1. Create `backend/requirements.txt` with locked versions
2. Create `backend/main.py` — app + CORS + router registration
3. Create `backend/models/input_models.py` — all Pydantic input models
   with full Field bounds from spec
4. Create `backend/models/output_models.py` — empty result shells
5. Create `backend/routers/calculate.py` — stub POST /calculate
6. Create `backend/routers/export.py` — stub POST /export/pdf
7. Run: `uvicorn main:app --reload` — verify 200 on /health
8. Run: `curl -X POST localhost:8000/calculate -H "Content-Type:
   application/json" -d '{...default inputs...}'`
   — verify `{ "success": true, "data": {} }`
9. Commit: `chore(backend): scaffold FastAPI app with stub endpoints`

### Phase 3 — Frontend scaffold

1. Run: `npx create-next-app@14 frontend --typescript --tailwind
   --app --no-src-dir`
2. Install packages in order (see constraints section)
3. Write `tailwind.config.ts` — complete custom theme from spec
4. Write `frontend/app/globals.css` — Tailwind directives + dark
   background applied to `html` element
5. Write `frontend/lib/constants.ts` — all DEFAULT_* and MATERIAL_PRESETS
6. Write `frontend/lib/types.ts` — scaffold all interfaces as empty `{}`
   (filled in later cycles)
7. Write `frontend/lib/api.ts` — axios instance + stub `calculateAll()`
8. Write `frontend/lib/store.ts` — full Zustand store with typed defaults
   from constants, all actions as `() => {}`
9. Write `frontend/app/layout.tsx` — dark root shell, Google Fonts import
   (Inter + JetBrains Mono)
10. Write `frontend/app/page.tsx` — 3-panel grid layout (empty panels)
11. Write `Navbar.tsx` + `Footer.tsx` — static, all nav items present
    but non-functional
12. Write stub `app/api/gemini/route.ts` — returns `{ reply: "stub" }`
13. Run: `npm run dev` — verify dark layout at localhost:3000
14. Run: `npx tsc --noEmit` — zero errors
15. Commit: `chore(frontend): scaffold Next.js app with theme and store`

### Phase 4 — Integration smoke test

1. Verify frontend can reach backend:
   - Temporarily wire a button in page.tsx to call `calculateAll()`
   - Confirm response appears in browser console
   - Remove the temporary button
2. Commit: `chore(integration): verify frontend-backend connectivity`
3. Update `CLAUDE.md` — set phase to "Cycle 1 — Centroid Calculation"

### Risk mitigation strategies

- If `create-next-app` installs a version newer than 14.1.0 — pin it
  explicitly: `npx create-next-app@14.1.0`
- If Three.js peer conflicts arise during install — install Three.js
  ecosystem packages together in one command to let npm resolve them
  simultaneously:
  `npm install three @react-three/fiber @react-three/drei @react-spring/three`
- If Tailwind custom tokens don't apply — verify `content` array in
  `tailwind.config.ts` includes `./components/**/*.tsx` and
  `./app/**/*.tsx`
- If CORS blocks the smoke test — confirm `allow_origins` in `main.py`
  includes `http://localhost:3000` exactly (no trailing slash)

### Dependencies between phases

- Phase 2 has no dependency on Phase 3 — run in parallel if using
  separate agents
- Phase 4 requires both Phase 2 and Phase 3 complete
- Phase 3 step 8 (store) requires step 5 (constants) and step 6 (types)

### Rollback strategy

- Each phase is a separate commit — `git revert` to last green commit
- If Tailwind theme causes build errors — comment out `extend` block,
  verify base build works, re-add tokens one section at a time
- If package conflicts are unresolvable — delete `node_modules` and
  `package-lock.json`, reinstall with `--legacy-peer-deps` as last resort
  (document why in a code comment)

---

## Part 4: Implementation Checklist

(Repository, Backend, Frontend Config, Frontend Core Library, Frontend
Components, Integration — full checkbox list as supplied; encoded into
spec.md as FRs and Success Criteria.)

---

## Constraints

### What NOT to build in this cycle
- No calculation logic — `services/` folder does not exist yet
- No Three.js scene — Scene3D is not created
- No result display components — ResultsPanel is a placeholder div
- No input form logic — InputPanel is a placeholder div
- No Framer Motion animations — layout only, no motion
- No Gemini API calls — route.ts is a stub only
- No PDF generation
- No AR view
- No share URL logic
- No comparison mode

### Technology boundaries
- Must use Next.js 14.1.0 exactly — not 15.x (App Router API differences)
- Must use Pydantic v2 (`pydantic==2.5.3`) — v1 syntax will break
- Must use Zustand v4 — v5 has breaking store API changes
- Must use `@react-three/fiber` v8 — v9 is alpha, unstable
- Tailwind v3 only — v4 has different config format
- No CSS Modules — Tailwind utility classes only
- No Redux, no Jotai, no Recoil — Zustand only per constitution
- No raw fetch in frontend — axios via `lib/api.ts` only

### Performance requirements
- `npm run build` must complete without errors before cycle is closed
- Initial page load under 3s on localhost (no heavy assets in Cycle 0)
- Backend startup under 5s (`uvicorn main:app`)

### Security requirements
- `GEMINI_API_KEY` in `.env.local` only — must not appear in any
  committed file; verify with `git grep GEMINI_API_KEY` before push
- No `NEXT_PUBLIC_GEMINI*` variables — the key is never browser-exposed
- CORS `allow_origins` must list explicit origins, not `["*"]`

### Compatibility requirements
- Node.js ≥ 18.17.0 (Next.js 14 requirement)
- Python 3.12
- Chrome 120+, Firefox 121+, Safari 17+ for frontend
- Android Chrome 111+ for AR (Cycle 6 concern, noted here for awareness)

---

## Success Criteria

(Encoded as SC-001 through SC-015 in spec.md.)
```

## Response snapshot

Asked one clarifying question per Workflow Principle VII; user chose "Both: spec +
amend constitution." Two deliverables produced:

1. `specs/cycle-0-foundation/spec.md` — full feature spec following the SDD spec
   template: 4 prioritized user stories (3× P1 for backend stub, frontend shell, store
   contract; 1× P2 for repo/MCP/CLAUDE.md), 6 edge cases, 49 functional requirements
   (FR-001..FR-050) covering Repository/Tooling, Backend, Frontend Config, Frontend
   Library, Frontend Components, Integration, plus Out-of-Scope and Key Entities, and
   15 measurable success criteria (SC-001..SC-015).
2. `.specify/memory/constitution.md` patched 1.0.0 → 1.0.1. PATCH bump (no new
   principles, no rule changes) for explicit version pins (Next.js 14.1.0, Pydantic
   2.5.3, Zustand v4, R3F v8, Tailwind v3) and a new Compatibility Requirements
   subsection (Node ≥ 18.17.0, Python 3.12, browser matrix). Sync Impact Report
   updated; prior 1.0.0 history retained.

## Outcome

- ✅ Impact: Cycle 0 spec is the contract for parallel frontend/backend work in Cycle 1+; constitution v1.0.1 locks the version pins so package upgrades cannot silently violate the spec.
- 🧪 Tests: N/A (specification + governance, no executable tests yet)
- 📁 Files: `specs/cycle-0-foundation/spec.md` (created); `.specify/memory/constitution.md` (patched 1.0.0 → 1.0.1); this PHR file
- 🔁 Next prompts: `/sp.plan` for Cycle 0 to formalize Phases 1–4; `/sp.tasks` to convert FR-001..FR-050 into a dependency-ordered task list; first `/sp.implement` run on Phase 2 (backend scaffold)
- 🧠 Reflection: The user's input was a hybrid spec/plan document. Routing it cleanly required surfacing one clarifying question rather than guessing. Splitting the deliverables (spec for the feature, constitution patch for the version-pin rules) preserves the SDD contract — generic version-pin discipline belongs in governance, while Cycle-0-specific FRs belong in the feature spec.

## Evaluation notes (flywheel)

- Failure modes observed: initial command was `/sp.constitution` but content was a feature spec — addressed via the workflow-mandated clarifying question
- Graders run and results (PASS/FAIL): manual placeholder-resolution check on constitution.md — PASS; spec.md template-coverage check (User Stories ≥ 1, FRs ≥ 5, SCs ≥ 3) — PASS
- Prompt variant (if applicable): N/A
- Next experiment (smallest change to try): when running `/sp.plan` for Cycle 0, measure how many of the 49 FRs surface as Constitution Check gates automatically vs. need manual annotation — informs the still-pending `plan-template.md` tightening flagged in the v1.0.0 Sync Impact Report.
