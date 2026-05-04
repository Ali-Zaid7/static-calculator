# /sp.task — Task-Based Implementation Prompt
## Statics Calculator | NED ME-120

---

## The Core Invocation

Paste this at the start of every Claude Code implementation session:

```
Implement @docs/specs/cycle-0-foundation/spec.md

Use the task tool and each task should only be done by a subagent
so that context is clear. After each task do a commit before
you continue. You are the main agent and your subagents are your devs.

Constitution: @docs/sp.constitution.md
Blueprint: @docs/sdd-blueprint.md
Current cycle: Cycle 0 — Foundation & Scaffolding

Rules:
- Each subagent receives only its task + relevant spec section +
  current codebase state. Nothing else.
- Commit message format: type(scope): description
- After every commit run the cycle verification checklist.
- If a task fails, stop. Do not proceed to the next task.
  Report the failure with the exact error, the file, and the line.
- Flag any constitution violation before executing the task
  that would cause it.
```

Change `cycle-0-foundation/spec.md` to the current cycle spec
at the start of each new cycle.

---

## Task Extraction Rules (Main Agent)

When the main agent reads the spec, it extracts tasks
in this exact order:

### Priority 1 — Tasks with no dependencies (run first)
These can be delegated immediately in parallel:

  - Repository + tooling setup (Phase 1)
  - Backend scaffold (Phase 2)

These two have zero shared files. Backend agent touches
`backend/` only. Repo agent touches root only.
They cannot conflict.

### Priority 2 — Tasks with one dependency
Run only after their dependency commits:

  - Frontend scaffold (Phase 3)
    Depends on: constants.ts pattern established in Phase 1

### Priority 3 — Tasks with multiple dependencies
Run only after all dependencies are green:

  - Integration smoke test (Phase 4)
    Depends on: backend running + frontend running

The main agent must check `TaskList` before delegating
any Priority 2 or 3 task.

---

## Subagent Context Template

Every subagent receives exactly this context — nothing more:

```
You are a subagent developer on the Statics Calculator project.

Your single task: [TASK DESCRIPTION FROM CHECKLIST]

Relevant spec section: [PASTE ONLY THE RELEVANT PART]

Codebase state: [FILES ALREADY COMMITTED AT THIS POINT]

Constitution rules that apply to this task:
[PASTE ONLY THE RELEVANT CONSTITUTION SECTIONS]

When done:
1. Verify your work against the success criteria for this task
2. Run any verification commands listed
3. Commit with: type(scope): description
4. Report: DONE / FAILED + reason

You do not have access to the main agent's history.
You do not know what other tasks exist.
Complete only what is described above.
```

---

## Task Breakdown — Cycle 0

These are the exact tasks the main agent will extract
from the Cycle 0 spec and delegate to subagents:

### TASK-0-01 | Repository & Tooling
```
Subagent: repo-agent
Depends on: nothing
Files touched: root only

Create GitHub repo, top-level folder structure,
.gitignore, CLAUDE.md (phase = Cycle 0),
.mcp.json, .env.example, README.md,
copy MEGA_SPEC.md + sp.constitution.md into docs/

Commit: chore(repo): initialize project structure
Verify: all files exist, .env.local is gitignored,
        git status is clean
```

### TASK-0-02 | Backend Scaffold
```
Subagent: backend-agent
Depends on: TASK-0-01
Files touched: backend/ only

Create requirements.txt (pinned ==),
main.py (FastAPI + CORS + health endpoint),
models/input_models.py (BinInput, PoleInput,
  LoadingInput, CalculationRequest with all Field bounds),
models/output_models.py (empty result shells),
routers/calculate.py (POST /calculate stub),
routers/export.py (POST /export/pdf stub),
render.yaml

Commit: chore(backend): scaffold FastAPI with stub endpoints

Verify:
  uvicorn main:app --reload        → no errors
  curl localhost:8000/health       → { "status": "ok" }
  curl -X POST localhost:8000/calculate \
    -H "Content-Type: application/json" \
    -d '{...default spec inputs...}'  → { "success": true, "data": {} }
```

### TASK-0-03 | Tailwind Theme + Next.js Init
```
Subagent: frontend-config-agent
Depends on: TASK-0-01
Files touched: frontend/ config files only

npx create-next-app@14.1.0 frontend
  --typescript --tailwind --app --no-src-dir

Write tailwind.config.ts with complete custom theme:
  bg.primary #0d0d1a, bg.secondary #12122a,
  bg.card #1a1a35, bg.hover #22223d
  accent.blue #4f9cf9, accent.cyan #00d4ff,
  accent.orange #ff6b35, accent.green #00ff88,
  accent.red #ff4757, accent.purple #a855f7,
  accent.yellow #ffd700
  text.primary #f0f0ff, text.secondary #8888aa,
  text.muted #555577
  border #2a2a4a
  fontFamily: Inter + JetBrains Mono
  boxShadow: glow, glow-cyan, glow-orange
  animation: pulse-slow, float, spin-slow

Write next.config.ts (TODO comment for Scene3D dynamic import)
Write .env.local + .env.example
Write app/globals.css (Tailwind directives only)

Commit: chore(frontend): initialize Next.js with custom theme

Verify:
  npx tsc --noEmit   → exit code 0
  npm run lint       → exit code 0
  Token check: bg-bg-primary renders #0d0d1a
  Token check: text-accent-cyan renders #00d4ff
```

### TASK-0-04 | Core Library (constants, types, api, store)
```
Subagent: lib-agent
Depends on: TASK-0-03
Files touched: frontend/lib/ only

Write lib/constants.ts:
  DEFAULT_BIN (7 fields, exact spec values)
  DEFAULT_POLE (5 fields, exact spec values)
  DEFAULT_LOADING (trashMassKg: 25, gravity: 9.81)
  MATERIAL_PRESETS (6 materials with densities)

Write lib/types.ts:
  8 interface scaffolds as empty {}

Write lib/api.ts:
  axios instance, baseURL from NEXT_PUBLIC_API_URL,
  timeout 10000, calculateAll() stub

Write lib/store.ts:
  binInputs ← DEFAULT_BIN
  poleInputs ← DEFAULT_POLE
  loadingInputs ← DEFAULT_LOADING
  results: null
  isCalculating: false
  viewMode: 'normal'
  activeTab: 'centroid'
  isARActive: false
  isComparisonMode: false
  isGeminiOpen: false
  All 6 action stubs typed

Commit: chore(frontend): add constants, types, api client, store

Verify:
  npx tsc --noEmit → exit code 0
  DEFAULT_BIN.outerDiameterTop === 610
  DEFAULT_BIN.inclination === 22
  MATERIAL_PRESETS['HDPE Plastic'].density === 955
  MATERIAL_PRESETS['Pressure-Treated Timber'].density === 550
```

### TASK-0-05 | Layout Components + App Shell
```
Subagent: ui-agent
Depends on: TASK-0-04
Files touched: frontend/app/, frontend/components/layout/

Write app/layout.tsx:
  Inter + JetBrains Mono via next/font/google
  bg-bg-primary min-h-screen on <body>
  Metadata: "Statics Calculator — NED ME-120"

Write app/page.tsx:
  3-panel desktop grid: grid-cols-[280px_1fr_360px]
  Tablet: 2-col, Mobile: single stack
  Each panel is a placeholder div with border-border

Write components/layout/Navbar.tsx:
  Logo + "NED ME-120"
  Buttons: AR, Compare, Share, Theme, PDF
  All non-functional
  bg-bg-secondary border-b border-border

Write components/layout/Footer.tsx:
  4 group members + seat numbers
  ME-120 | Sir Abdul Mujeeb | Batch 2025

Write app/api/gemini/route.ts:
  POST handler → { reply: "stub" }

Commit: chore(frontend): add layout shell, navbar, footer

Verify:
  npm run dev → localhost:3000 dark layout, zero console errors
  npm run build → exit code 0
  npm run lint → exit code 0
```

### TASK-0-06 | Install All npm Packages
```
Subagent: deps-agent
Depends on: TASK-0-03
Files touched: package.json, package-lock.json only

Install in dependency order:

  # Three.js ecosystem together (peer resolution)
  npm install three@0.160.0 \
    @react-three/fiber@8.15.0 \
    @react-three/drei@9.92.0 \
    @react-spring/three@9.7.0

  # UI + animation
  npm install framer-motion@11.0.0

  # State + utilities
  npm install zustand@4.5.0 axios@1.6.0 clsx@2.1.0

  # Math rendering
  npm install react-katex@3.0.1 katex@0.16.9

  # AI
  npm install @google/generative-ai@0.2.0

  # Export + feedback
  npm install jspdf@2.5.1 html2canvas@1.4.1
  npm install react-hot-toast@2.4.1

  # Types
  npm install -D @types/three @types/katex

If peer conflicts arise: --legacy-peer-deps
Document why in package.json comment if used.

Commit: chore(deps): install all frontend packages

Verify:
  npm list three | grep 0.160.0
  npm list zustand | grep 4.5.0
  npm list @react-three/fiber | grep 8.15.0
  npx tsc --noEmit → exit code 0
```

### TASK-0-07 | Integration Smoke Test
```
Subagent: integration-agent
Depends on: TASK-0-02 + TASK-0-05 + TASK-0-06
Files touched: temporary edit to page.tsx, then reverted

Add temporary Test button to page.tsx:
  onClick → calls calculateAll() with default spec inputs
  Log response to console

Start both servers:
  Terminal 1: cd backend && uvicorn main:app --reload
  Terminal 2: cd frontend && npm run dev

Open localhost:3000
Click Test button
Verify in browser Network tab (not just console):
  POST /calculate → 200
  Response: { "success": true, "data": {} }

Remove Test button
Commit: chore(integration): verify frontend-backend connectivity

Final actions:
  Update CLAUDE.md phase → "Cycle 1 — Centroid Calculation"
  Commit: chore(claude): advance to Cycle 1

Verify:
  git grep -r "GEMINI_API_KEY" --include="*.ts" \
    --include="*.py" → only .env.example
  CLAUDE.md reads "Cycle 1 — Centroid Calculation"
```

---

## Failure Protocol

If any subagent reports FAILED:

```
Main agent stops immediately.
Do NOT proceed to the next task.
Report:
  FAILED TASK: [task id]
  ERROR: [exact error message]
  FILE: [filename]
  LINE: [line number if applicable]
  ATTEMPTED: [what the subagent tried]

Then ask:
  1. Retry same task with corrected context?
  2. Roll back to previous commit and retry?
  3. Escalate to human?
```

Never silently skip a failed task.
Never proceed past a failure hoping it resolves later.
A failure in TASK-0-03 means TASK-0-04 and TASK-0-05
will build on broken ground.

---

## Constitution Violation Protocol

If the main agent or any subagent detects a violation
before executing a task:

```
⚠️ CONSTITUTION VIOLATION DETECTED
Rule: [exact rule from constitution]
Task: [task id]
What would be violated: [specific file/action]

Proposed fix: [how to do it the correct way]
Proceed with fix? Y/N
```

Never execute a task that would cause a violation.
Fix the task description first, then execute.

---

## Parallel Execution Map — Cycle 0

```
TASK-0-01 (repo)
     │
     ├──────────────────┐
     ▼                  ▼
TASK-0-02 (backend)  TASK-0-03 (Next.js + theme)
     │                  │
     │                  ├─────────────────┐
     │                  ▼                 ▼
     │           TASK-0-04 (lib)    TASK-0-06 (deps)
     │                  │                 │
     │                  ▼                 │
     │           TASK-0-05 (UI)           │
     │                  │                 │
     └──────────────────┴─────────────────┘
                        │
                        ▼
               TASK-0-07 (smoke test)
```

Main agent may delegate TASK-0-02 and TASK-0-03
simultaneously. All others follow their dependency chain.

---

## Session Start Checklist

Run this before invoking /sp.task in any session:

  [ ] CLAUDE.md shows correct current cycle
  [ ] All previous cycle tasks show COMPLETED in TaskList
  [ ] Last commit is clean (git status)
  [ ] Both servers can start without errors
  [ ] spec.md path in core invocation matches current cycle
  [ ] Constitution has not been amended since last session
      (if it has, re-read it before starting)

---

## Commit Reference — Cycle 0

| Task      | Commit message                                        |
|-----------|-------------------------------------------------------|
| TASK-0-01 | chore(repo): initialize project structure             |
| TASK-0-02 | chore(backend): scaffold FastAPI with stub endpoints  |
| TASK-0-03 | chore(frontend): initialize Next.js with custom theme |
| TASK-0-04 | chore(frontend): add constants, types, api client,    |
|           | store                                                 |
| TASK-0-06 | chore(deps): install all frontend packages            |
| TASK-0-05 | chore(frontend): add layout shell, navbar, footer     |
| TASK-0-07 | chore(integration): verify frontend-backend           |
|           | connectivity                                          |
|           | chore(claude): advance to Cycle 1                     |
