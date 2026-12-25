# KEMET — Free-plan-only implementation policy

## Non-negotiable billing rule
- Cloudflare account and services must remain on the $0 Workers Free plan.
- Do not enable Workers Paid, paid add-ons, paid AI models, prepaid credits, or usage-based billing.
- Do not add a payment method or configure automatic upgrades on the user's behalf.
- No deployment or production migration is authorized by this document.
- When a free quota is exhausted, return a clear 429/503 response and stop. Never silently fall back to a paid provider.

## Approved infrastructure target
- Cloudflare Workers Free for the API runtime.
- Cloudflare D1 on Workers Free for authentication, sessions, projects, jobs, and usage counters.
- Cloudflare Workers AI only within its daily free allocation and only with models explicitly available to Workers Free.
- Static Pages hosting remains separate; the current repository workflow deploys Pages from `main`, not this audit branch.

## Current official free limits checked 2026-12-25
- Workers Free: 100,000 requests/day and 10 ms CPU time per invocation.
- D1 Free: 5 million rows read/day, 100,000 rows written/day, 5 GB total account storage, 500 MB maximum per database, and 10 databases/account.
- Workers AI: 10,000 Neurons/day free allocation. On Workers Free, excess usage fails rather than being billed; on Workers Paid, usage above the allocation is billable.
- If any limit is reached, the app must fail closed and explain when the quota resets. Do not suggest upgrading as the automatic recovery path.

Official references:
- https://developers.cloudflare.com/workers/platform/pricing/
- https://developers.cloudflare.com/d1/platform/pricing/
- https://developers.cloudflare.com/d1/platform/limits/
- https://developers.cloudflare.com/workers-ai/platform/pricing/

## Data and security design
- Password verifiers and sessions belong server-side in D1; never trust localStorage role, VIP, or quota values.
- Store only a cryptographic hash of each random session token in D1. Send the raw token only in a Secure, HttpOnly, SameSite cookie.
- Password hashing must use Web Crypto PBKDF2-SHA256 with a per-user random salt and a documented work factor; use constant-time comparison where applicable.
- Enforce ownership in every project/job query with the authenticated user ID.
- Admin authorization must be a server-side role check; never derive it from an email allowlist shipped to the browser.
- Apply request-size limits, input validation, rate limits, CSRF protection for cookie-authenticated writes, and explicit CORS origin allowlists.
- Keep provider secrets only in Worker secrets. Never expose them to browser code or return them in API responses.
- Do not use paid-provider fallback paths (including paid OpenAI/Anthropic/Meta APIs). A configured key is not proof that a provider is free.

## Repository findings to resolve before rollout
- The existing Worker currently has no D1 binding in `worker/wrangler.toml`.
- Existing Worker routes include unauthenticated job writes/reads, wildcard CORS, and optional paid-provider branches. These must be corrected before any public deployment.
- The current GitHub Actions workflow deploys Pages only when `main` changes; it does not deploy the Worker.
- A real D1 database must be created in the user's Cloudflare account before its database ID can be placed in Wrangler configuration. Do not invent or commit a fake ID.

## Release gate
Do not deploy or merge until:
1. D1 is created on the Free plan and its real database ID is configured.
2. Server-side registration/login/logout/session validation is integrated with the existing UI.
3. All privileged and user-owned endpoints enforce server-side identity and ownership.
4. Paid provider branches are disabled and free quota exhaustion is handled without paid fallback.
5. Automated tests cover auth, session revocation, CSRF/CORS, cross-user access, quota exhaustion, and secret leakage.
6. Browser tests verify registration, login, project persistence, AI features, and offline behavior.


## Free media generation integrations (audit branch)

- **Egyptian neural speech:** Microsoft Azure Speech F0, voices `ar-EG-SalmaNeural` and `ar-EG-ShakirNeural`. The documented F0 allocation is 500,000 neural characters/month. Configure locally as `region|subscription-key`; use an F0 Speech resource only. Do not upgrade to S0 or attach paid services. The key is sent directly from the user's browser to Azure and remains in that browser's local storage; this is BYOK, not a shared platform credential.
- **Image generation:** Cloudflare Workers AI, pinned to `@cf/black-forest-labs/flux-2-klein-4b`. Configure as `FREE|account-id|API-token`. The prefix is an explicit user assertion that the account is on Workers Free. Cloudflare documents 10,000 Neurons/day. On Workers Free, usage beyond the allocation fails; on Workers Paid, overage is billed. Do not connect a Workers Paid account. The API token is stored locally in the browser; create a narrowly scoped token with Workers AI run permissions only.
- **Video:** no cloud text-to-video API with a durable, unrestricted, no-payment free quota was verified. The platform's existing browser-side timeline/export path remains the zero-inference-cost production route: use generated stills, Azure narration, sound design, transitions, subtitles and render locally. Open video weights such as LTX-2.5 are an optional self-host route, but require GPU compute and are not a free hosted API.
- **No silent paid fallback:** a provider error stops that provider. Local/native speech and local video export remain available.

Official references:
- Azure F0 pricing: https://azure.microsoft.com/en-us/pricing/details/speech/
- Azure Egyptian voices: https://learn.microsoft.com/en-us/azure/ai-services/Speech-Service/language-support
- Cloudflare FLUX.2 Klein: https://developers.cloudflare.com/workers-ai/models/flux-2-klein-4b/
- Cloudflare pricing: https://developers.cloudflare.com/workers-ai/platform/pricing/
- LTX-2.5 source/weights: https://github.com/Lightricks/LTX-Video
