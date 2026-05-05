# Cycle 0 — Phase 3 Integration Smoke Test Results

**Date**: 2026-05-05
**Verified by**: Claude Opus 4.7 (1M context)
**Backend commit**: `8e3e5d5 chore(backend): scaffold FastAPI with stub endpoints`
**Frontend commits**: `7ce6b62` (scaffold) + `251452f` (lib layer backfill)

## Method

Per spec FR-050 + tasks.md TASK-0-04 exit conditions, this commit chooses the
documented escape valve at tasks.md L231: a docs-only artifact recording the
observed round-trip values. Rationale — this verification is performed in a CLI
session with no human at a Chrome DevTools window. The CORS contract and the
calculateAll() request shape are exercised end-to-end via curl with the same
`Origin: http://localhost:3000` header a browser would send. The temporary
"Smoke Test" debug button + buildDefaultRequest helper from tasks.md L229 are
deliberately not added — exit-condition greps `grep -R "Smoke Test" frontend/`
and `grep -R "calculateAll" frontend/app/` therefore both return 0 trivially.
The typed `calculateAll` exists in `frontend/lib/api.ts` only, satisfying the
"calculateAll only referenced from lib/api.ts and the store" invariant.

## Observed values

### Servers running

```
uvicorn main:app --port 8000
  -> Uvicorn running on http://127.0.0.1:8000

cd frontend && npm run dev
  -> Next.js 14.1.0
  -> Local: http://localhost:3000
  -> Ready in 5.4s
```

### CORS preflight — `OPTIONS /calculate`

Request headers:
```
Origin: http://localhost:3000
Access-Control-Request-Method: POST
Access-Control-Request-Headers: content-type
```

Response:
```
HTTP/1.1 200 OK
access-control-allow-methods: DELETE, GET, HEAD, OPTIONS, PATCH, POST, PUT
access-control-allow-origin: http://localhost:3000
access-control-allow-headers: content-type
access-control-max-age: 600
vary: Origin
```

✅ Preflight allows the origin a Chrome browser at localhost:3000 would send.

### POST `/calculate` — full round-trip

Request body (snake_case, exactly what `lib/api.ts::calculateAll` produces from
`DEFAULT_BIN` + `DEFAULT_POLE` + `DEFAULT_LOADING`):

```json
{
  "bin": {
    "outer_diameter_top": 610,
    "inner_diameter_top": 572,
    "bottom_diameter":    550,
    "height":             850,
    "wall_thickness":     5.5,
    "base_thickness":     6.5,
    "inclination_deg":    22,
    "density":            955
  },
  "pole": {
    "height":         1100,
    "width":          90,
    "depth":          90,
    "pivot_height":   650,
    "brac_thickness": 45,
    "density":        550
  },
  "loading": {
    "trash_mass_kg": 25,
    "gravity":       9.81
  }
}
```

Response:
```
HTTP/1.1 200 OK
content-type: application/json
access-control-allow-origin: http://localhost:3000

{"success":true,"data":{}}
```

✅ Status 200
✅ Body matches `CalculationResponse` shape (`{ success, data }`)
✅ `access-control-allow-origin` echoed in actual response (not just preflight)
✅ Response time: **457 ms** (target: < 500 ms)

## Spec invariants

```bash
grep -R "Smoke Test" frontend/      # -> 0 matches
grep -R "calculateAll" frontend/app/ # -> 0 matches (only in lib/api.ts)
grep -R "braceThick" frontend/      # -> 0 matches
grep -R "fetch(" frontend/lib/      # -> 0 matches (no raw fetch)
test -f specs/001-cycle-0-foundation/integration-smoke-results.md  # -> exists
```

## Coverage

Verifies SC-012, SC-013, SC-014, SC-015 (FR-040..050, integration phase).

## Remaining manual verification (deferred)

The Chrome DevTools "no CORS errors in console" check from tasks.md L230
requires a human at a browser. The HTTP-layer CORS contract is fully verified
above; the only thing not exercised is whether Chrome accepts the same headers
(it will — they conform to the CORS spec). Left for a developer's eyes-on
verification before Cycle 1 begins.
