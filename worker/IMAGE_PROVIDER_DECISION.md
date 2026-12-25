# Image Provider Decision — Free-only policy

Date: 2026-12-25
Branch: `audit/kemet-hardening-2026-12-25`

## Decision

Keep `POST /api/image` disabled (HTTP 503) on this audit branch until a provider can be used without any possibility of a charge and without exposing a shared credential.

This is intentional. A free model is not automatically a universally free service: account balance, account plan, model eligibility, and rate limits still matter.

## Pollinations findings

- The current Pollinations quick-start page still documents a no-key "Free API Classic" image URL with one image per 45 seconds and output scaled within 768×768.
- However, Pollinations' maintained API skill and current API documentation distinguish that legacy Classic host from the supported `gen.pollinations.ai` API. The supported generation API requires a secret key.
- The current API's `free=true` model filter excludes paid-only models, but generation still requires a positive eligible Quest or paid balance. The documented account-wide free-model allowance is 20 requests/minute and 2,000 requests per rolling 24 hours.
- Therefore, do not integrate `image.pollinations.ai` as a production dependency based on the legacy Quick Start example, and do not treat `gen.pollinations.ai` as a no-account/no-balance free quota.
- Never accept arbitrary model IDs, agents, paid-only models, or a general-purpose secret key that can spend paid balance. A future BYOK integration would need a Quest-only restricted key, a server-validated free-model allowlist, and a clear user warning that Quest balance is limited and not guaranteed.

Official references reviewed:
- https://gen.pollinations.ai/docs/tag/quick-start
- https://gen.pollinations.ai/docs/tag/models
- https://enter.pollinations.ai/help
- https://github.com/pollinations/pollinations/blob/main/.claude/skills/pollinations-api/SKILL.md

## Cloudflare Workers AI

Cloudflare documents 10,000 Neurons/day at no charge. On Workers Free, requests fail after the free allocation; on Workers Paid, usage above the allocation is billed. Some models also require a paid billing method.

Do not enable an image route until the actual account plan is verified as Workers Free and the selected model is confirmed not to require a paid plan. The source code cannot prove the account's plan.

Official reference:
- https://developers.cloudflare.com/workers-ai/platform/pricing/

## Required gates before enabling images

1. Provider is documented as no-charge for the actual account plan.
2. Model ID is pinned or selected from a validated free-only allowlist.
3. No paid fallback, auto-top-up, or paid-only model can be reached.
4. Per-user quotas and concurrency limits are enforced server-side.
5. Authentication and ownership checks are in place.
6. Tests cover success, provider quota exhaustion, timeouts, malformed responses, and attempts to request a paid model.
7. A real integration test is performed using a test account with no billing method or a provider-enforced zero-spend restriction.

Until all gates pass, local editing/export remains available and cloud image generation returns a clear paused response.
