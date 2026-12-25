# KEMET Cinema — Quality Audit Phase 1

Date: 2026-12-25
Branch: `audit/kemet-hardening-2026-12-25`
Status: **NOT READY FOR PRODUCTION**
Scope: Static repository inspection only. No production resources, Cloudflare data, secrets, or deployed services were accessed or changed.

## Safety boundary

- All work in this audit is restricted to this branch.
- Do not merge to `main`, deploy Pages/Worker, run Wrangler against the checked-in config, or change Cloudflare resources without separate explicit approval.
- The checked-in `worker/wrangler.toml` currently names the production D1 database ID `ed75ade8-af36-4920-86a0-02dc54efab7c`. Do not run migrations, local Worker commands, or other Wrangler commands using this file until a test-only config is created and independently checked.
- No paid plan, paid add-on, prepaid credit, or paid-provider fallback is allowed.

## Confirmed high-priority findings

### P0 — Production resource is referenced by the audit-branch config
`worker/wrangler.toml` binds D1 as `DB` to `kemet-cinema-db` using the production database ID. It does not define `KEMET_KV`, although `worker/src/index.js` reads/writes `env.KEMET_KV`. This config is unsafe for local execution and internally incomplete. No Wrangler command should be run against it.

### P0 — Authentication and authorization are not server-trusted
`js/cinema-accounts.js` stores users, password verifiers, and the current session email in browser storage. Admin/owner checks are performed in browser JavaScript. Worker `/api/jobs` accepts owner data from the request and does not validate a server-side session or ownership. Client-side roles and owner fields cannot protect user data or privileged operations.

### P0 — Provider credentials and quota controls need redesign
The browser account module stores provider values in localStorage/IndexedDB user records. Quota counters and VIP/role flags are also client-controlled. These cannot enforce quotas, protect secrets, or establish entitlements. Existing keys should not be copied into logs, reports, or commits.

### P0 — Paid-provider code paths violate the strict free-only release policy
Worker source includes optional paid Anthropic, OpenAI, and Meta API paths. The image route can attempt Meta before Workers AI, and video route logic mentions Meta. A configured secret must never enable a paid provider. The free-only policy must be enforced structurally with an allowlist, not by comments or user convention.

### P1 — Arbitrary URL proxy needs SSRF protections
`POST /api/proxy-fetch` accepts an arbitrary HTTPS URL and fetches it server-side. HTTPS-only validation does not prevent requests to private/internal address ranges, metadata endpoints, or redirect-based bypasses. Restrict to explicit approved hosts, reject credentials and nonstandard ports, validate every redirect, cap response size/time, and return only expected content types.

### P1 — Wildcard CORS and public write routes
Worker CORS currently allows `*`. Cookie-based authentication will require explicit origin allowlists, CSRF protections, and method/content-type checks. Public job writes/reads must not be enabled without authenticated ownership enforcement.

### P1 — Service-worker regular expressions appear over-escaped
In `sw.js`, the asset-extension and Cache-Control regular expressions are written with doubled backslashes inside regex literals (for example `/\\.(?:css.../` and `/\\b(?:private|no-store)\\b/`). In JavaScript regex literals these match a literal backslash followed by a character/letter rather than the intended extension dot / word boundaries. This likely prevents static asset classification and private/no-store detection from working as intended. Add unit tests for both cases before changing cache behavior.

### P1 — Media/export claims require verification
The Worker video route wraps upstream bytes as `data:video/mp4` without validating the actual container/codec. Browser export may fall back to WebM. Never label an output MP4 unless the actual file container and codecs are verified.

## Additional verified repository facts

- Root app is static HTML with multiple large browser JavaScript modules.
- `worker/migrations/0001_init.sql` describes users/sessions/projects/jobs/daily_usage, which differs from the reported test D1 schema (users/jobs/productions). Do not apply this migration to any existing database.
- Reported test D1 schema and version/failure tests are user-supplied test results, not independently reproduced by this audit.
- Jobs currently use KV keys `job:<id>`; the user reports no productions KV records.
- Existing service worker has a navigation/static-asset cache and excludes `/api/` and `/downloads/`; its regex behavior must be corrected and tested before relying on its cache guarantees.

## Recommended execution plan

1. **Freeze and isolate test configuration:** create a separate test-only Wrangler config with no production IDs, use only the confirmed test D1 and exact KV namespace binding after the owner supplies/verifies those IDs. Add a guard that refuses production database names/IDs in test scripts.
2. **Establish automated checks:** JavaScript syntax checks, worker route tests, service-worker regex tests, static security checks, and browser smoke tests. Add CI that runs on this branch/PR but never deploys.
3. **Harden the Worker:** strict CORS, input/body limits, safe URL fetch allowlist, rate limiting, consistent error responses, and remove paid providers completely.
4. **Implement server-side identity:** registration/login/logout, hashed random session tokens in D1, Secure/HttpOnly/SameSite cookies, CSRF controls, role checks, and per-record ownership checks.
5. **Migrate persistence safely:** keep KV as rollback source, use one D1 version-checked write path and durable retry/outbox semantics, reconcile all records, then test failure/replay/concurrency. Do not enable dual-write or cut over yet.
6. **Protect browser data:** stop persisting provider secrets in browser storage; provide a migration/export flow for existing local projects and credentials without silently uploading them.
7. **Verify product quality:** test prompt-to-plan, image, TTS, video, editing, export, APK, offline mode, mobile responsiveness, accessibility, and performance on representative devices.
8. **Release gate:** no merge/deploy until all automated and manual checks pass and the owner separately approves release.

## Not done

- No source files changed in the application or Worker.
- No SQL or Cloudflare API action was executed.
- No secrets were read or changed.
- No Pages or Worker deployment occurred.
- No change was made to `main`.
