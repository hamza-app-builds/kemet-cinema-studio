# KEMET Cinema AI — Security Hardening Phase 2

Date: 2026-12-25
Branch: `audit/kemet-hardening-2026-12-25`

## Scope and safety

- Changes are limited to this audit branch.
- No merge to `main`.
- No Worker deployment.
- No Cloudflare production D1/KV access or mutation.
- No secrets, tokens, or paid credits were added or changed.

## Changes made

### 1. Fail-closed job API

The previous `GET/POST /api/jobs` implementation accepted a client-supplied `owner` and allowed unfiltered listing. This did not establish a trusted user identity or enforce record ownership.

Both methods now return HTTP 503 with `AUTH_REQUIRED` until server-verified sessions and per-user authorization are implemented. This intentionally suspends cloud job persistence rather than exposing user data.

### 2. Disable unrestricted remote URL proxy

The previous `POST /api/proxy-fetch` accepted arbitrary HTTPS URLs and fetched them server-side. HTTPS-only validation does not prevent SSRF to private/internal services, metadata endpoints, or redirect-based destinations.

The route now returns HTTP 503 with `URL_FETCH_DISABLED`. Re-enable only after a strict hostname allowlist, redirect validation, IP-range checks, and response size/type limits are implemented.

### 3. Free-only provider paths

Earlier in this branch, paid Anthropic/OpenAI/Meta paths were removed. This follow-up also removes OpenRouter OAuth/key storage (which placed one shared credential in KV), Mistral/NVIDIA/SambaNova/Cohere trial or credit-based routes, Pollinations image fallback, and Hugging Face hosted inference because a token does not prove that inference is non-billable. Video now fails closed with `FREE_PROVIDER_NOT_VERIFIED`; image generation uses Cloudflare Workers AI only and has no external fallback. Gemini and Groq remain optional configured providers, but the code cannot verify the billing tier of their accounts: use only accounts confirmed to be on free tiers and configure provider-side spending protections if available. Cloudflare Workers AI usage is still subject to the Cloudflare account's plan/limits.

### 4. Service worker cache policy

Earlier in this branch, malformed regex escaping was corrected for static asset detection and `private/no-store` cache directives; the cache version was incremented.

### 5. Isolated test config template

Added `worker/wrangler.test.example.toml` with separate `kemet-cinema-db-test` naming and `KEMET_KV` binding. Both resource IDs are explicit placeholders, so the file is intentionally non-runnable until the real test-only D1 and KV identifiers are supplied. The existing `worker/wrangler.toml` was not changed and still points at the production D1 ID; do not run Wrangler with it.

## Regression tests added

- `tests/worker-security-lockdown.test.cjs`: verifies the job API fails closed and arbitrary URL fetching is disabled.
- `tests/worker-free-only.test.cjs`: verifies paid/trial/unverified provider credentials and endpoints are absent, shared OpenRouter KV credential routes are removed, third-party image fallback is absent, and video fails closed.
- `tests/service-worker-cache.test.cjs`: verifies static asset and private/no-store regex behavior.

These are source-level regression tests (not Cloudflare integration or browser E2E tests). They were executed by GitHub Actions workflow run `51788165720` on audit commit `69ab31148362aa46685d0d7e742229a357a55b55`: **8 tests passed, 0 failed**. The run does not validate live Cloudflare bindings, D1/KV connectivity, provider billing, or deployed behavior.

## Remaining blockers before production readiness

1. Implement server-side registration/login, password hashing with a modern KDF, secure session cookies, CSRF protection, and rate limiting.
2. Enforce user ownership on every jobs/projects/productions read and write.
3. Decide and implement a safe KV/D1 architecture. A separate test-only config now exists at `worker/wrangler.test.toml`; verify its resource isolation and reconcile the actual test D1 schema before applying any migration. The production `worker/wrangler.toml` still points at the production D1 ID and does not declare `KEMET_KV`; never use it for test commands.
4. Audit every AI endpoint for provider cost exposure, enforce server-side quotas/rate limits, and remove any provider whose free terms/limits are not verified for the intended use.
5. Re-enable remote ZIP/watermark fetching only with a documented allowlist and SSRF protections.
6. Verify Gemini/Groq billing tiers and Cloudflare account limits before any production use; source code cannot infer whether a provider account has billing enabled.
7. Add integration tests against isolated test resources and browser end-to-end tests.
8. Reconcile this branch with the latest `main` history before any merge. Current branch comparison showed divergence; no merge was attempted.

## Operational impact

Until authentication and ownership checks exist:
- Cloud job read/write is intentionally unavailable (503).
- Arbitrary remote URL proxying is intentionally unavailable (503).
- Local browser-side project editing/export is not changed by these route lockdowns.

## Release status

**Not production-ready.** No deployment or production data changes were performed.

## Follow-up: public inference and D1 migration safety

A further review found that public Worker routes could invoke Gemini, Groq, Cloudflare Workers AI, Gemini TTS, or an unofficial Google Translate TTS endpoint without server-verified identity or atomic per-user quotas. Because the owner requires zero charges and the provider account billing tiers cannot be verified from source code, the following routes now fail closed on the audit branch:

- `POST /api/plan`, `POST /api/image`, `POST /api/tts`, and `POST /api/video`.
- `POST/GET /api/jobs` remains disabled until trusted authentication and ownership checks exist.
- `POST /api/proxy-fetch` remains disabled pending SSRF-safe allowlisting.
- `GET /api/voices` returns metadata only.
- `POST /api/review` runs deterministic local checks only; no AI inference.
- `GET /api/quota` reports paused provider status and no longer publishes unverified daily quota numbers.
- Unknown API routes now return 404.

This deliberately reduces cloud functionality until non-billable provider tiers, authentication, and per-user limits can be proven. No live Worker was deployed.

The checked-in `worker/migrations/0001_init.sql` is now explicitly marked **LEGACY DRAFT — DO NOT APPLY**. It conflicts with the reported existing test D1 schema. Added `worker/D1_SCHEMA_RECONCILIATION.md` with the owner-reported `jobs`, `productions`, `version`, and `kv_migration_log` fields, the already-tested stale-write behavior, read-only schema inspection queries, and gates for designing a safe additive migration. No D1 query or migration was run.

Regression coverage was expanded for public inference shutdown, quota claims, fail-closed jobs, unknown routes, and migration safety. The audit workflow also runs `node --check worker/src/index.js` before the Node test suite.

## Policy correction: preserve documented free tiers

The owner clarified that services with a genuine no-cost quota should remain available. The audit branch now distinguishes free allocations from trial credits and pay-as-you-go:

- **Gemini API:** restored as direct browser BYOK for projects that remain on Google's no-billing Free tier. Google does not publish one universal RPM/RPD ceiling for every project; the actual project limit must be read in AI Studio. Do not attach Cloud Billing.
- **Groq:** restored as direct browser BYOK for accounts that remain on Groq Free. Limits vary by model/account and are shown in the Groq console. Do not upgrade to Developer.
- **OpenRouter:** restored with the fixed `openrouter/free` router, not a caller-selected model. The documented baseline for free variants without purchased credits is 20 requests/minute and 50 requests/day. No paid-model fallback is configured.
- **Cloudflare Workers AI:** Cloudflare documents 10,000 Neurons/day at no charge on Workers Free, after which requests fail; on Workers Paid, usage above the free allocation is billed. The project's public Worker inference endpoints remain paused until authentication and quota/plan safeguards are in place. This is a security gate, not a claim that Workers AI has no free allocation.
- **Pollinations:** free models exist, but they require a positive eligible Quest or paid balance. A first key may receive a small Quest balance; billable models and agents must not be used. It is not enabled as an automatic image fallback until the integration pins free-only model IDs and verifies the balance/model price.
- **Hugging Face:** Free users currently have no included Inference Provider credits in the current pricing documentation. This is distinct from public ZeroGPU Spaces, which may have their own quotas. No paid Inference Provider route is enabled.
- **Paid fallback:** none. A provider quota error must stop that provider; do not silently switch to a paid model or endpoint.

Client changes:
- Restored Gemini, Groq, and OpenRouter free-tier text generation using user-supplied keys (BYOK).
- Removed the automatic production Worker URL from browser calls.
- Pinned OpenRouter to `openrouter/free`.
- Removed invented fixed daily ceilings for Gemini/Groq from the UI; it now labels their limits as provider/account-specific.
- Image generation stays paused until a free-only image route is implemented and tested. This avoids substituting a billable service.

Important limitation: browser-side daily counters are convenience indicators, not security controls. The provider's own Free-tier enforcement is authoritative. Users must not enter API keys belonging to paid/billing-enabled accounts. A server-authenticated quota ledger is still required before shared server-side keys can safely be used.

## Image provider audit correction — 2026-12-25

A deeper review found that Pollinations documentation is not consistent enough to justify enabling its legacy anonymous image URL: the Quick Start still shows a no-key Classic route, while the maintained API skill identifies that host as legacy/retired and directs integrations to the supported `gen.pollinations.ai` API. The supported API requires a secret key, and even its `free=true` models require a positive eligible Quest or paid balance. Its shared free-model allowance is 20 requests/minute and 2,000 per rolling 24 hours. Accordingly, neither Pollinations endpoint is enabled in the Worker; the legacy host must not be treated as a guaranteed free production quota.

Cloudflare Workers AI has a documented 10,000 Neurons/day free allocation, but usage above that allocation is billed on Workers Paid, and some models require a paid billing method. The actual account plan is not verifiable from repository code. Keep `POST /api/image` paused until the account plan, model eligibility, and server-side quota controls are verified.

Added `worker/IMAGE_PROVIDER_DECISION.md` and `tests/image-provider-safety.test.cjs` to record this decision and prevent accidental reintroduction of the retired host or unverified paid fallback. These tests are source-level checks, not live provider integration tests.


## Free media providers added — 2026-12-25

- Added direct BYOK Azure Speech F0 integration for Egyptian Arabic neural voices `ar-EG-SalmaNeural` and `ar-EG-ShakirNeural`. The UI accepts `region|key`; audio is requested from the user's browser and cached in memory for replay. The provider's F0 tier documents 500,000 neural characters/month. No Azure Paid/S0 fallback is configured.
- Added direct BYOK Cloudflare Workers AI image generation pinned to `@cf/black-forest-labs/flux-2-klein-4b`. The UI requires the explicit `FREE|account-id|token` format and validates account ID and token shape. This is intended only for a Workers Free account; the 10,000 Neurons/day allowance can be exceeded with billing on Workers Paid. The browser does not call the project Worker or any production endpoint for this feature.
- API credentials remain in browser local storage under the existing BYOK design. This is not equivalent to a server-side vault and remains exposed to same-origin XSS; users should use narrowly scoped provider keys and avoid shared/public devices.
- Cloudflare image generation and Azure speech require real credentials and browser CORS/runtime verification. CI tests only validate source-level safeguards and cannot prove provider credentials, plan tier, CORS or generated media quality.
- No free hosted text-to-video service with a durable no-payment quota was verified. Existing browser timeline/export is retained as the genuinely no-inference-cost video assembly path; LTX-2.5 is documented only as a self-host option requiring GPU resources.
