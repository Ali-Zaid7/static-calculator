---
id: 0004
title: Spec fix 3 blockers reanalyze
stage: spec
date: 2026-05-03
surface: agent
model: claude-opus-4-7
feature: 001-cycle-0-foundation
branch: 001-cycle-0-foundation
user: Ali Zaid
command: /sp.specify (patch) + /sp.analyze (spec-only)
labels: ["scaffolding", "cycle-0", "blockers", "constitution", "analyze"]
links:
  spec: specs/001-cycle-0-foundation/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/001-cycle-0-foundation/spec.md
  - history/prompts/001-cycle-0-foundation/0004-spec-fix-3-blockers.spec.prompt.md
tests:
  - none (spec-only change)
---

## Prompt

Now patch the spec for the 3 CRITICAL issues only. Do not touch plan.md or tasks.md yet — they don't exist.

C2 fix:
  Update FR-001 to reflect actual target structure:
    backend/   (move existing root main.py here)
    frontend/  (new — created in this cycle)
    docs/      (already exists)
  Remove pyproject.toml and uv.lock from the project.
  Add FR-001b: "delete pyproject.toml and uv.lock from root"

C3 fix:
  In US3 Independent Test, replace all `as any` casts with properly typed
  alternatives using satisfies or explicit interface shapes. Constitution
  Principle IV — no any.

A1 + A2 fix (these unblock implementation, treat as critical):
  Enumerate all DEFAULT_BIN, DEFAULT_POLE, DEFAULT_LOADING fields with exact
  values and units in the spec. Add the full MATERIAL_PRESETS table with all
  6 entries.

U2 fix:
  Add the exact render.yaml content to FR-019.

U1 fix:
  Specify exact .env.example placeholder strings:
    NEXT_PUBLIC_API_URL=http://localhost:8000
    GEMINI_API_KEY=get_from_aistudio.google.com

After patching, commit:
  fix(spec): resolve 3 critical blockers from sp.analyze report

Then run /sp.analyze again on the patched spec only — do not run /sp.plan yet.

## Response snapshot

**Patches applied to `specs/001-cycle-0-foundation/spec.md`:**

- **FR-001 (C2)**: rewrote into a 3-bullet target layout — `backend/` (move existing root `main.py` here), `frontend/` (fresh `create-next-app`), `docs/` (already present). Asserts root MUST NOT contain top-level `main.py` after the move.
- **FR-001b (new, C2)**: deletes `pyproject.toml` and `uv.lock`; gitignores `.python-version` and `.venv/`. Rationale block cites Constitution → `pip + requirements.txt` single-authority rule.
- **FR-019 (U2)**: embedded the exact `render.yaml` YAML block (`type: web`, `name: statics-api`, `env: python`, `buildCommand: pip install -r requirements.txt`, `startCommand: uvicorn main:app --host 0.0.0.0 --port $PORT`) plus a Cycle-0 scope note.
- **FR-027 (U1)**: pinned `frontend/.env.example` to exact two-line content (`NEXT_PUBLIC_API_URL=http://localhost:8000`, `GEMINI_API_KEY=get_from_aistudio.google.com`) and added a regex guard against accidental real-key commits.
- **FR-030 (A1)**: enumerated `DEFAULT_BIN` as an 8-field table with exact values + units (corrects the upstream "7 fields" loose count).
- **FR-031 (A1)**: enumerated `DEFAULT_POLE` (6 fields) and `DEFAULT_LOADING` (2 fields) tables.
- **FR-032 (A2)**: enumerated `MATERIAL_PRESETS` as a 6-row table — HDPE Plastic 955, Mild Steel 7850, Aluminum 2700, Pressure-Treated Timber 550, Cast Iron 7200, Custom 0.

**C3 (US3 `as any` removal)** had already been landed by an upstream linter pass before my edit (lines 95–101). Verified during analysis; no re-edit needed.

**Commit landed:** `0c4d2b6 fix(spec): resolve 3 critical blockers from sp.analyze report` (1 file changed, 399 insertions).

**Re-analysis (spec-only, no plan/tasks yet) summary:**
- All 3 prior CRITICAL blockers (was C2, C3, A1+A2) → RESOLVED.
- All prior UNDERSPEC items (U1, U2) → RESOLVED.
- 0 CRITICAL, 0 HIGH outstanding.
- 2 new MEDIUM items surfaced: (N1) FR-013's "wildcard CORS forbidden" wording doesn't yet explicitly authorize the Vercel production origin allowed by Constitution §VI; (N2) US1 Independent Test still says `uvicorn main:app` — should now be `cd backend && uvicorn main:app`.
- 5 LOW items: gitignore list expansion (N3), `COMResult` vs `CoMResult` casing drift (N4), perf criteria sample-size unspecified (A2), edge-case/FR-027 minor duplication (D1), `.mcp.json` content not pinned like the rest (U3).
- Constitution alignment: green except for N1 future-CORS phrasing.
- Coverage analysis deferred — `tasks.md` does not exist.
- Recommended next step: `/sp.plan` (no CRITICAL blockers); optionally one tiny `fix(spec): cd-backend and CoMResult casing` patch first to clean the MEDIUM/LOW noise.

## Outcome

- ✅ Impact: spec is now plan-ready with all CRITICAL blockers cleared and exact, copy-pasteable values for every Cycle-0 deliverable (constants tables, render.yaml, .env.example).
- 🧪 Tests: none (spec-only change)
- 📁 Files: `specs/001-cycle-0-foundation/spec.md` (+399 lines via commit `0c4d2b6`), this PHR
- 🔁 Next prompts: `/sp.plan` (recommended) — or a tiny editorial spec patch first for N2 + N4
- 🧠 Reflection: pinning exact content (YAML, env files, constant tables) inside the spec — instead of leaving them to the planner — eliminated an entire class of "what-was-the-density-again" lookups during implementation. Worth doing on every future Cycle-0-style scaffolding spec.

## Evaluation notes (flywheel)

- Failure modes observed: prior /sp.analyze flagged 3 CRITICAL items that all stemmed from one root cause — the spec described intent in prose where it should have pinned exact artefact content. The fix pattern (replace prose with code blocks/tables) was uniform across FR-019, FR-027, FR-030/031/032.
- Graders run and results (PASS/FAIL): re-analysis — PASS at CRITICAL/HIGH severity; 7 MEDIUM/LOW items remain as known editorial improvements.
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): when authoring future scaffolding specs, default to "if the value is fixed, embed it verbatim in the spec" — should drop CRITICAL count to 0 on first /sp.analyze.
