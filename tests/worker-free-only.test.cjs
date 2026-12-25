"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const worker = fs.readFileSync("worker/src/index.js", "utf8");

test("worker excludes paid, trial-credit, and unverified provider paths", () => {
  for (const forbidden of [
    "ANTHROPIC_API_KEY",
    "OPENAI_API_KEY",
    "META_API_KEY",
    "api.anthropic.com",
    "api.openai.com",
    "api.meta.ai",
    "muse-video-2.0",
    "OPENROUTER_API_KEY",
    "openrouter.ai",
    "MISTRAL_API_KEY",
    "NVIDIA_API_KEY",
    "SAMBANOVA_API_KEY",
    "COHERE_API_KEY",
    "POLLINATIONS_API_KEY",
    "gen.pollinations.ai",
    "HF_TOKEN",
    "router.huggingface.co",
    "ELEVENLABS_API_KEY",
  ]) {
    assert.equal(worker.includes(forbidden), false, forbidden);
  }
});

test("video route fails closed because hosted inference billing is not verified", () => {
  assert.match(worker, /code: "FREE_PROVIDER_NOT_VERIFIED"/);
  assert.match(worker, /Video generation is paused to prevent unexpected charges/);
  assert.match(worker, /fallback: "cinematic_stills"/);
});

test("image route has no third-party fallback after Cloudflare Workers AI", () => {
  assert.match(worker, /No third-party image fallback/);
  assert.equal(worker.includes("gen.pollinations.ai"), false);
});

test("shared external credential vault routes are absent", () => {
  assert.equal(worker.includes("/api/openrouter/start"), false);
  assert.equal(worker.includes("/api/openrouter/callback"), false);
  assert.equal(worker.includes("openrouter_key"), false);
  assert.equal(worker.includes("openrouter_verifier"), false);
});
