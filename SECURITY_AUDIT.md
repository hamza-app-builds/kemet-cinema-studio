# KEMET Cinema — Security & Release Gate

Audit branch: `audit/kemet-hardening-2026-12-25`
Status: **NOT READY FOR PRODUCTION**. These notes describe verified client-side behavior; they are not a penetration test.

## Confirmed findings

1. **Authentication is browser-local.** The account registry and session email are read from `localStorage`. Password hashes are also stored in the browser. This does not establish identity on a trusted server and can be edited or copied by the browser owner.
2. **Password hashing fallback is weak.** The current client function falls back to a short non-cryptographic hash if Web Crypto is unavailable. Do not use that fallback for authentication.
3. **Authorization is client-side.** Admin/owner decisions are derived in JavaScript from static email-hash allowlists. A user controls the client runtime, so these checks cannot protect privileged server operations.
4. **Provider credentials are stored in browser storage.** Gemini, Groq, OpenRouter, Cloudflare and other provider values are saved in per-user browser records. Anyone with access to the browser profile or injected same-origin script may read them.
5. **Quota counters and VIP state are client-side.** Local quota values are editable and cannot enforce provider limits or paid entitlements.
6. **AI requests are sent from the browser when no Worker is configured.** Direct provider API calls expose the configured provider key to the browser environment.
7. **MP4 export is capability-dependent.** The recorder tries MP4 MIME types but falls back to WebM when unsupported. A file extension must never be treated as proof of MP4 encoding; true MP4 requires a verified MP4 recorder or server-side remux and MIME/container validation.

## Changes made in this branch

- Service worker now caches only same-origin navigation and static asset file types; arbitrary same-origin GET responses are not cached.
- Responses marked `private` or `no-store` are not added to the cache.
- Offline fallback is limited to navigation shell requests; missing scripts, stylesheets, images and data resources return an explicit offline response.
- HTML asset query versions are aligned with the service-worker precache version.
- App connection badge wording no longer implies that cloud AI generation is ready merely because the site is reachable.

## Required backend migration before production

1. Add a real server-side identity provider or backend auth service. Store users and password verifiers server-side only; use a modern password hash (Argon2id preferred, or a vetted PBKDF2/scrypt implementation), minimum password policy, email verification and reset flow.
2. Issue revocable, short-lived sessions using Secure, HttpOnly, SameSite cookies. Add CSRF protection, strict CORS/origin allowlists, rate limits and login abuse monitoring.
3. Move admin/owner/VIP authorization to server-side role/entitlement records. Never trust client role flags, email hashes, quota values or feature locks.
4. Remove provider API keys from browser storage and direct browser-to-provider calls. Keep keys in server/Worker secret storage; proxy requests through authenticated, authorized endpoints with per-user quotas and request-size limits.
5. Validate every server request: schema, prompt length, allowed model/provider, content type, upload size, output size, ownership of project IDs, and abuse/rate limits.
6. Add audit logs without logging passwords, tokens, API keys or private prompt contents.
7. Migrate existing local projects explicitly and safely. Do not silently upload local data; obtain user consent and provide export/rollback.
8. Add automated tests for unauthorized admin calls, account takeover attempts, rate limits, secret leakage, cross-user project access, quota bypass and session revocation.

## Release gate

Do not merge or deploy until backend auth and secret handling are implemented, the security tests pass, image/video generation is verified end-to-end, and MP4 files are inspected for an actual MP4 container and H.264/AAC compatibility. A successful JavaScript build alone is not sufficient.
