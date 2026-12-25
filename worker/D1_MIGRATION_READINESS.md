# D1 Migration Readiness — Audit Branch Only

Date: 2026-12-25
Branch: `audit/kemet-hardening-2026-12-25`
Status: **BLOCKED — no production migration or Worker cutover authorized**

This document records repository inspection only. It does not apply SQL, change Cloudflare resources, enable dual-write, deploy a Worker, or modify `main`.

## Verified repository state

- `worker/wrangler.toml` declares a D1 binding named `DB` for `kemet-cinema-db`.
- The same Wrangler file does **not** declare a KV namespace binding named `KEMET_KV`.
- `worker/src/index.js` still reads/writes job records through `env.KEMET_KV` in `POST /api/jobs` and `GET /api/jobs`; it does not use `env.DB` for application persistence.
- Therefore, the checked-in Worker configuration and Worker code are not yet a complete, internally consistent runtime configuration. Do not deploy this combination.
- `worker/migrations/0001_init.sql` creates a different schema (users/sessions/projects/jobs/daily_usage) from the reported live D1 schema (users/jobs/productions). It must not be applied to the existing database without an explicit schema reconciliation and a tested migration plan.
- The current browser account UI uses client-side account state and local storage/IndexedDB. A D1 jobs migration alone does not make authentication or authorization server-trusted.
- The Worker includes optional branches for paid providers (including Anthropic, OpenAI, and Meta). The free-only release policy requires those paths to be disabled, not merely left unused by convention.

## Blocking decisions before implementation

1. **Authoritative schema:** capture and review the exact `PRAGMA table_info` output from the isolated test database and reconcile it with every checked-in migration. Do not infer schema from a prior report.
2. **KV binding and compatibility:** decide whether the existing KV namespace is still bound and identify its exact binding name. Keep KV operational for rollback; never guess or invent a namespace ID.
3. **Version semantics:** define how D1 allocates versions atomically and how each logical update obtains the allocated version before writing to KV. D1 and KV do not share a transaction; a D1 allocation followed by a failed KV write needs a durable retry/outbox design.
4. **Write ordering:** all writes to a given record must pass through one version-checked D1 UPSERT path. A stale version must be rejected without changing any business fields. Explicit clearing must use a documented sentinel/clear operation, not ambiguous NULL behavior.
5. **Reconciliation:** counts and matching IDs are insufficient. Compare normalized record payloads (excluding intentionally different timestamps/metadata), report missing/extra IDs and field-level mismatches, and repeat until stable.
6. **Authorization:** before exposing D1-backed user/job data, derive user identity server-side and enforce ownership in every query. Client localStorage identity is not authentication.
7. **Free-only enforcement:** remove paid-provider fallback branches and fail closed on quota exhaustion. Never automatically upgrade or route to a paid provider.
8. **Testing:** add automated tests for stale/new versions, simultaneous updates, KV-success/D1-failure, D1-success/KV-failure, Worker interruption/retry, intentional field clearing, ownership isolation, and quota exhaustion.

## Safe next implementation slice

The next safe code change should be a test-only persistence module and automated tests against a disposable local/test D1 database, isolated from the production database and production Worker. Do not change public API routing or enable dual-write until the test harness proves the invariants above.

## Explicitly not performed

- No SQL was executed against `kemet-cinema-db`.
- No Cloudflare Worker code was deployed or changed in Cloudflare.
- No dual-write was enabled.
- No KV namespace was disabled or modified.
- No changes were made to `main` or the published site.
