---
id: 0001
title: Statics Calculator Constitution
stage: constitution
date: 2026-05-03
surface: agent
model: claude-opus-4-7
feature: none
branch: master
user: Ali Zaid
command: /sp.constitution
labels: ["constitution", "spec-driven-development", "nextjs", "fastapi", "threejs", "gemini"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - .specify/memory/constitution.md
  - history/prompts/constitution/0001-statics-calculator-constitution.constitution.prompt.md
tests:
  - none (constitution document, no executable tests)
---

## Prompt

Here is your `/sp.constitution` prompt:

---

```
# /sp.constitution — Statics Calculator Project Constitution
## NED University ME-120 | Stack: Next.js 14 + FastAPI + Three.js + Gemini AI

---

## Architecture Principles

- Every feature begins as a standalone module before integration (e.g., build `centroid.py` and test it in isolation before wiring to the API router)
- Frontend components are built bottom-up: atoms → sections → panels → pages
- All frontend-to-backend communication goes through `lib/api.ts` only — no direct fetch calls inside components
- Zustand store is the single source of truth for all shared state — no prop drilling beyond one level
- Calculation logic lives exclusively in backend services (`services/`) — the frontend only displays results, never recalculates
- Three.js scene objects are contained within `visualization/` components — no Three.js imports outside that folder
- The Gemini API key is accessed only through the Next.js API route (`app/api/gemini/route.ts`) — never exposed to the client bundle

---

## Technology Constraints

- **Frontend:** Next.js 14 (App Router) with TypeScript strict mode enabled — no `any` types
- **Styling:** Tailwind CSS using only the custom theme tokens defined in `tailwind.config.ts` — no arbitrary values except for one-off pixel corrections
- **3D:** React Three Fiber + Drei + `@react-spring/three` for animations — no direct Three.js imperative code outside of R3F hooks
- **State:** Zustand — no Redux, no Context API for global state
- **Animations:** Framer Motion for UI transitions, `@react-spring/three` for 3D transitions — no CSS keyframes for component-level animations
- **Backend:** Python 3.12 + FastAPI — strict Pydantic v2 models on all inputs and outputs
- **Math:** NumPy for all numerical operations in backend services — no raw Python math loops where NumPy vectorization applies
- **PDF export:** ReportLab server-side for engineering reports; `jsPDF` + `html2canvas` client-side for quick exports only
- **AI:** `gemini-1.5-flash` model exclusively — no other Gemini models (free tier compliance)
- **HTTP client:** Axios in `lib/api.ts` — no raw `fetch` in frontend code
- **Equations rendering:** `react-katex` — no MathJax, no plain unicode approximations

---

## Code Quality Standards

- No component longer than 150 lines — split into subcomponents rather than extending
- No backend service function longer than 60 lines — extract helpers
- Every Pydantic model field has a `Field(...)` with `ge`/`le` bounds where numeric — no unbounded inputs
- All public Python functions have docstrings with Args and Returns sections
- All TypeScript interfaces live in `lib/types.ts` — no inline type definitions in component files
- Every calculation step returned from the backend includes: `step` (int), `title` (str), `formula` (str), `result` (str) — this shape is the contract, never deviate
- React components use named exports — no default exports except for Next.js page files
- Zustand actions are the only place state mutations occur — no `setState` patterns outside the store
- Every numeric value displayed in the UI goes through `.toFixed(3)` or equivalent — no raw float display
- Minimum 80% test coverage on all backend `services/` functions

---

## File & Folder Rules

- New backend calculation logic → `backend/services/{name}.py` first, then imported into `routers/calculate.py`
- New frontend UI section → `components/{category}/{ComponentName}.tsx` matching the folder structure in the spec exactly
- Shared constants (default values, material presets) → `frontend/lib/constants.ts` only — never hardcoded inside components
- Environment variables:
  - Frontend: `NEXT_PUBLIC_API_URL` and `GEMINI_API_KEY` — no other secrets
  - Backend: no secrets needed at runtime beyond what Render injects
- All `.env` files are gitignored — provide `.env.example` with placeholder values

---

## API Contract Rules

- Every backend route returns a consistent envelope:
  ```json
  { "success": true, "data": { ... } }
  { "success": false, "error": "message" }
  ```
- The `POST /calculate` endpoint always returns all four result sections together: `centroid`, `com`, `equilibrium`, `stability` — no partial responses
- All dimensions in API payloads are in **millimeters** — conversion to other units happens in the frontend display layer only
- All masses in API payloads are in **kilograms**, forces in **Newtons**
- CORS allows `localhost:3000` in development and the Vercel production URL only — no wildcard origins in production

---

## 3D Visualization Rules

- All 3D geometry dimensions are scaled from mm to Three.js units by dividing by 100 (1 unit = 100mm)
- Centroid marker color: `#00d4ff` (cyan) — never change this
- Center of Mass marker color: `#ff6b35` (orange) — never change this
- Force vector arrows: `#ff4757` (red) for weights, `#4f9cf9` (blue) for reactions — never change these
- Markers animate via `useSpring` from `@react-spring/three` on every result update — no instant position jumps
- The scene camera default position is `[15, 12, 15]` with `fov: 45` — this is the spec, don't alter it

---

## Security Requirements

- `GEMINI_API_KEY` never leaves the Next.js server — it is only read in `app/api/gemini/route.ts`
- `NEXT_PUBLIC_*` prefix is reserved for values safe to expose to the browser — no secrets use this prefix
- All numeric inputs are validated with Pydantic bounds on the backend regardless of frontend validation
- No user-supplied strings are passed directly to ReportLab without sanitization
- Share URL state is base64-encoded (not encrypted) — do not store sensitive data in it

---

## Gemini AI Rules

- The system prompt always includes the current `calculationContext` JSON — never send a message without context
- Max tokens per request: 1000 — keep the assistant concise and engineering-focused
- Model: `gemini-1.5-flash` — free tier is 1,500 requests/day; do not add retry loops that could burn quota
- Suggested prompt chips are hardcoded in `GeminiAssistant.tsx` — they do not come from the API

---

## Workflow Rules

- When a spec section is ambiguous, ask one clarifying question before writing any code — do not assume
- For every architectural decision not covered by this constitution, propose three implementation options and wait for selection
- Build and test each backend service in isolation before connecting to the router
- Build and test each frontend component with hardcoded mock data before connecting to the Zustand store
- Commit after each completed module with this format: `type(scope): description`
  - Types: `feat`, `fix`, `style`, `refactor`, `test`, `chore`
  - Examples: `feat(centroid): add composite body volume calculation`, `fix(3d): correct bin taper geometry scaling`
- When you identify a violation of this constitution, flag it explicitly with: `⚠️ CONSTITUTION VIOLATION: [rule] — [what was found]`
- When a placeholder `[PLACEHOLDER]` appears in spec output values, implement the actual formula — never render the literal string

---

## Build Order (Mandatory Sequence)

1. Backend services (centroid → com → equilibrium → stability) with unit tests
2. FastAPI routers + Pydantic models
3. Zustand store + TypeScript types
4. `lib/api.ts` client
5. Input Panel components (no 3D, no results yet)
6. Results Panel (wired to mock data)
7. Connect Input → API → Results (full loop working, no 3D)
8. 3D Scene (Scene3D → PoleModel → BinModel → Markers → ForceVectors)
9. FBD SVG Diagram
10. Gemini AI Assistant
11. Share URL + Comparison Mode
12. PDF Export
13. AR View (last — most experimental)
14. Deployment (Render backend → Vercel frontend)
```

---

A few things to note about how this constitution is tuned for your specific project:

The **build order** section is critical for spec-driven development — it prevents you from building the 3D scene before the math is verified, which is the most common mistake on this type of project. Get the numbers right first, visualize second.

The **API contract rules** enforce millimeters and kilograms as the canonical units so the frontend and backend never disagree on what a number means.

The **Gemini rules** protect your free tier quota from being accidentally burned by retry logic or chatty prompts.

## Response snapshot

Ratified the Statics Calculator Constitution at v1.0.0. Replaced all template placeholders
in `.specify/memory/constitution.md` with seven declarative principles, plus dedicated
sections for Technology Constraints, Code Quality Standards, File/Folder/API Contract
Rules, 3D Visualization Rules, Gemini AI Rules, Build Order, and Governance. Prepended a
Sync Impact Report flagging plan/spec/tasks templates as ⚠ pending review for tighter
alignment with the new principles. Ratification and last-amended dates set to 2026-05-03.

## Outcome

- ✅ Impact: Initial constitution ratified at v1.0.0; all subsequent /sp.plan, /sp.spec, and /sp.tasks runs now have a concrete compliance gate.
- 🧪 Tests: N/A (governance document, not executable code)
- 📁 Files: `.specify/memory/constitution.md` (rewritten); this PHR file created
- 🔁 Next prompts: tighten Constitution Check in `.specify/templates/plan-template.md`; review `spec-template.md` and `tasks-template.md` for unit-system and 80%-coverage gates; run `/sp.specify` for the first feature (likely centroid backend service)
- 🧠 Reflection: The constitution leans heavily on NON-NEGOTIABLE invariants (build order, type strictness, secret boundary) because this project's failure modes are all in those categories — bundled API keys, client/server numerical drift, and 3D-before-math premature optimization.

## Evaluation notes (flywheel)

- Failure modes observed: none yet (initial ratification)
- Graders run and results (PASS/FAIL): manual placeholder-resolution check — PASS (no `[ALL_CAPS]` tokens remain)
- Prompt variant (if applicable): N/A
- Next experiment (smallest change to try): on first `/sp.plan` run, measure how many Constitution Check gates fire automatically vs. need manual prompting — refine plan-template.md from there.
