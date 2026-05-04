# Prior Commits — Recreated as Reference Only

This file records the two commits that existed in the **previous** git repository
(`E:\.git`, which tracked the entire E: drive) for the path `code/bin/`. Those commits
are **not** carried into the new project-scoped repository at `E:\code\bin\.git`.
Their tree state is what you see on disk at the moment the new repo was initialized;
no patches are applied here.

This record exists for traceability — so anyone reading the new repo's history can
see what came before the clean initialization.

## Repo migration context

- **Old repo**: `E:\.git` — single git repo encompassing the entire E: drive (project
  files plus unrelated material). Discovered during Cycle 0 readiness gate.
- **New repo**: `E:\code\bin\.git` — initialized fresh on 2026-05-04, scoped to the
  Statics Calculator project only.
- **Why**: deploy hooks (Render/Vercel), portability to GitHub, clean `.gitignore`
  boundary, and constitution path assumptions all require `code/bin/` to be the
  project root.

## Commit 1 (most recent in old repo)

```
SHA:    0c4d2b60fa451814982af3065d02c5e40b6c149e
Branch: 001-cycle-0-foundation
Author: Ali Zaid
Subject: fix(spec): resolve 3 critical blockers from sp.analyze report

Body:
- FR-001: enumerate target backend/, frontend/, docs/ layout and require
  moving root main.py into backend/main.py
- FR-001b: delete pyproject.toml and uv.lock; gitignore .python-version,
  .venv (constitution mandates pip + requirements.txt as single Python
  dependency authority)
- FR-019: pin exact render.yaml content for backend/ deploy
- FR-027: pin exact .env.example content with literal placeholder values
- FR-030/031/032: enumerate all DEFAULT_BIN (8 fields), DEFAULT_POLE,
  DEFAULT_LOADING field/value/unit tables and full MATERIAL_PRESETS
  table with all 6 entries and exact densities

(US3 Independent Test 'as any' removal landed earlier via linter.)
```

The content of this commit is **already in the on-disk `specs/001-cycle-0-foundation/spec.md`**
at the moment of the new repo's initial commit — it does not need to be re-applied.

## Commit 2 (older)

```
SHA:    5eb68ac5008d0958f7838767a12522b8115c605f
Branch: 001-cycle-0-foundation
Author: Ali Zaid
Subject: chore(docs): save Cycle 0 task prompt to prompts/
Body:   (no body)
```

The content of this commit is **already in the on-disk `history/prompts/001-cycle-0-foundation/`**
at the moment of the new repo's initial commit — it does not need to be re-applied.
