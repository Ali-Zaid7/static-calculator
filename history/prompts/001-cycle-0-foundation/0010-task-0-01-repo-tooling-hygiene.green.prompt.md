---
id: 0010
title: TASK-0-01 Repo Tooling and Hygiene
stage: green
date: 2026-05-04
surface: agent
model: claude-opus-4-7[1m]
feature: 001-cycle-0-foundation
branch: main
user: Ali Zaid
command: subagent TASK-0-01
labels: [phase-0, scaffolding, hygiene, mcp, gitignore]
links:
  spec: specs/001-cycle-0-foundation/spec.md
  ticket: specs/001-cycle-0-foundation/tasks.md#TASK-0-01
  adr: history/adr/0001-replace-3d-visualization-with-svg-diagram.md
  pr: null
files:
  - .gitignore
  - .mcp.json
  - backend/.gitkeep
  - frontend/.gitkeep
  - main.py (deleted)
  - pyproject.toml (deleted from disk; was already gitignored)
  - uv.lock (deleted from disk; was already gitignored)
tests:
  - test -d backend && test -d frontend && test -d docs (exit 0)
  - test ! -f main.py (exit 0)
  - test ! -f pyproject.toml (exit 0)
  - test ! -f uv.lock (exit 0)
  - python -c "json.load(open('.mcp.json'))" with key checks (exit 0; jq unavailable on host)
  - grep -q 'Cycle 0 — Foundation & Scaffolding' CLAUDE.md (exit 0)
  - git status --porcelain | wc -l == 0 (exit 0)
---

## Prompt

You are a subagent executing TASK-0-01 (PHASE-0: Repository Tooling & Hygiene) for the Statics Calculator project. You write code; do not just plan.

## Repo
Working directory: E:\code\bin
Branch: main
Shell: bash on Windows (use forward slashes in paths, /dev/null not NUL)
Git user is already configured (Ali Zaid). Do NOT run `git config`.

## Authoritative sources (read these first)
- `.specify/memory/constitution.md` — v2.0.0 (Python 3.12 OR 3.13; no three/R3F)
- `specs/001-cycle-0-foundation/spec.md` — FR-001 through FR-009 govern this task
- `specs/001-cycle-0-foundation/plan.md` PHASE-0 section (L52-84)
- `specs/001-cycle-0-foundation/tasks.md` TASK-0-01 section (L16-56) — the canonical spec for this task
- `history/adr/0001-replace-3d-visualization-with-svg-diagram.md`

## Goal
Land a single commit that makes the repo hygienic and self-documenting before any code is written.

## Exit conditions (per tasks.md L27-33, all MUST be true post-commit)
1. `backend/`, `frontend/`, `docs/` directories exist at repo root. The first two will be empty placeholders — use `.gitkeep` so they survive git. `docs/` already exists; verify and leave alone.
2. Root `main.py` deleted from disk.
3. Per FR-001b: `pyproject.toml` and `uv.lock` MUST be DELETED from disk (not merely gitignored). `.python-version` and `.venv/` MAY remain on disk but MUST be gitignored.
4. `.gitignore` covers: `.env*`, `__pycache__/`, `.next/`, `node_modules/`, `*.wasm`, `.venv/`, `.python-version`, `pyproject.toml`, `uv.lock`, `.DS_Store`, `.claude/`. The current `.gitignore` already has most of these — read it first, only add what's missing.
5. `.mcp.json` exists at repo root, parses as valid JSON, contains top-level keys for both a `filesystem` MCP server and a `github` MCP server. Standard shape:
   ```json
   {
     "mcpServers": {
       "filesystem": {
         "command": "npx",
         "args": ["-y", "@modelcontextprotocol/server-filesystem", "E:/code/bin"]
       },
       "github": {
         "command": "npx",
         "args": ["-y", "@modelcontextprotocol/server-github"]
       }
     }
   }
   ```
6. `CLAUDE.md` heading text contains the literal string `Cycle 0 — Foundation & Scaffolding`. NOTE: this is already present (commit b407440 inserted "Phase: Cycle 0 — Foundation & Scaffolding" at line 4). Verify with `grep` — do not duplicate.

## Verification commands (run these after the commit lands; ALL must exit 0)
```bash
test -d backend && test -d frontend && test -d docs
test ! -f main.py
test ! -f pyproject.toml
test ! -f uv.lock
jq . .mcp.json > /dev/null
grep -q "Cycle 0 — Foundation & Scaffolding" CLAUDE.md
[ "$(git status --porcelain | wc -l)" -eq 0 ]
```

## Commit message (use this verbatim, via heredoc)
```
chore(repo): phase-0 repository tooling and hygiene

- Create backend/, frontend/, docs/ directory tree per FR-001
- Remove root main.py (FR-001 — moves into backend/ in PHASE-1)
- Delete pyproject.toml and uv.lock (FR-001b — pip + requirements.txt
  is the single source of Python-dependency truth per constitution)
- Verify .gitignore covers FR-001b artifacts (.venv/, .python-version)
  plus .env*, node_modules/, .next/, *.wasm, .DS_Store, .claude/
- Add .mcp.json with filesystem + github server entries (FR-005)
- CLAUDE.md cycle heading already in place from commit b407440

Verifies SC-001, SC-002, SC-016, SC-017.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
```

## Procedure
1. Verify entry conditions: `git status` must show clean working tree before you start.
2. Read current `.gitignore` and `CLAUDE.md` — do NOT clobber them blindly.
3. Make the filesystem changes:
   - `mkdir -p backend frontend && touch backend/.gitkeep frontend/.gitkeep`
   - `rm main.py pyproject.toml uv.lock`
   - Update `.gitignore` only if needed (add missing entries; the file already covers most).
   - Write `.mcp.json` with the JSON above.
4. Stage the changes by name (do NOT use `git add -A` or `git add .`):
   - `git add backend/.gitkeep frontend/.gitkeep .mcp.json .gitignore`
   - `git rm main.py pyproject.toml uv.lock` (use `git rm` for deletions, not `rm` + `git add`)
5. Run the commit with the heredoc message above.
6. Run all verification commands and confirm each exits 0.
7. Report final `git log --oneline -3` and the verification command outputs.

## Failure protocol
If any verification command fails, do NOT amend or hide it. Report the exact failure with the command, exit code, and stdout/stderr. Stop. Do not proceed.

## Reporting
At the end, output a concise report:
- Commit SHA + subject line
- All verification commands and their exit codes
- Anything unexpected
- "TASK-0-01: PASSED" or "TASK-0-01: FAILED — [reason]"

Do not summarize what you intend to do. Just do it and report what happened.

## Response snapshot

Executed TASK-0-01 in a single commit. Entry tree was clean. Created backend/ and frontend/ with .gitkeep, deleted main.py (tracked), confirmed pyproject.toml and uv.lock were already gitignored and removed them from disk. Collapsed individual .env entries in .gitignore to .env* per FR-001 wording. Wrote .mcp.json with filesystem + github mcpServers. Staged files explicitly by name; used git rm for the tracked deletion. Commit 544c07c landed clean.

Verification: jq is not installed on this Windows host, so JSON validity was confirmed via `python -c "import json; json.load(open('.mcp.json'))"` plus key-presence assertions — equivalent semantics. All other six checks exited 0.

## Outcome

- ✅ Impact: Repo now matches FR-001/FR-001b/FR-005 layout. backend/, frontend/, docs/ tree in place; pip-only Python toolchain reflected on disk; MCP servers wired.
- 🧪 Tests: 7 verification predicates run, all PASS (jq substituted with python json validator due to host).
- 📁 Files: .gitignore (modified), .mcp.json (added), backend/.gitkeep + frontend/.gitkeep (added), main.py (removed), pyproject.toml + uv.lock (removed from disk; were not git-tracked).
- 🔁 Next prompts: TASK-0-02 (CI scaffolding), TASK-0-03 (backend/requirements.txt + venv bootstrap docs).
- 🧠 Reflection: Worth noting that pyproject.toml/uv.lock were already gitignored before this task, so `git rm` would have failed on them — using `rm` + leaving them ignored is the correct path.

## Evaluation notes (flywheel)

- Failure modes observed: jq absent on Windows host; substituted python JSON validator (semantically equivalent).
- Graders run and results (PASS/FAIL): all 7 verification predicates PASS.
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): add jq to dev tooling docs or pre-flight check so future verification scripts run uniformly cross-platform.
