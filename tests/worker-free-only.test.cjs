"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const worker = fs.readFileSync("worker/src/index.js", "utf8");

test("worker contains no server-side metered provider credentials or inference calls", () => {
  for (const forbidden of [
    "ANTHROPIC_API_KEY", "OPENAI_API_KEY", "META_API_KEY",
    "api.anthropic.com", "api.openai.com", "api.meta.ai",
    "OPENROUTER_API_KEY", "openrouter.ai",
    "MISTRAL_API_KEY", "NVIDIA_API_KEY", "SAMBANOVA_API_KEY",
    "COHERE_API_KEY", "POLLINATIONS_API_KEY", "gen.pollinations.ai",
    "HF_TOKEN", "router.huggingface.co", "ELEVENLABS_API_KEY",
    "GEMINI_API_KEY", "GROQ_API_KEY",
    "generativelanguage.googleapis.com", "api.groq.com",
    "translate.googleapis.com", "env.AI.run"
  ]) assert.equal(worker.includes(forbidden), false, forbidden);
});

test("all cloud generation endpoints fail closed until billing and auth are verified", () => {
  for (const code of ["GENERATION_PAUSED", "FREE_PROVIDER_NOT_VERIFIED", "TTS_PAUSED"]) {
    assert.ok(worker.includes(code), code);
  }
  assert.match(worker, /Cloud plan generation is paused to prevent unexpected charges/);
  assert.match(worker, /Cloud image generation is paused to prevent unexpected charges/);
  assert.match(worker, /Cloud voice generation is paused/);
  assert.match(worker, /Video generation is paused to prevent unexpected charges/);
});

test("quota endpoint does not publish fictitious daily limits", () => {
  assert.match(worker, /paused_for_billing_safety/);
  assert.equal(/limit:\s*\d+/.test(worker), false);
});

test("jobs endpoint remains fail-closed and does not trust client owner values", () => {
  assert.match(worker, /if \(url\.pathname === "\/api\/jobs"\)/);
  assert.match(worker, /code: "AUTH_REQUIRED"/);
  assert.equal(/searchParams\.get\("owner"\)|String\(b\.owner/.test(worker), false);
});

test("shared external credential vault and arbitrary proxy routes remain disabled", () => {
  assert.equal(worker.includes("/api/openrouter/start"), false);
  assert.equal(worker.includes("/api/openrouter/callback"), false);
  assert.equal(worker.includes("openrouter_key"), false);
  assert.match(worker, /code: "URL_FETCH_DISABLED"/);
});

test("review route is local-only and unknown routes return 404", () => {
  assert.match(worker, /engine: "local rules reviewer"/);
  assert.match(worker, /code: "NOT_FOUND"/);
  assert.equal(worker.includes("generativelanguage.googleapis.com"), false);
});
