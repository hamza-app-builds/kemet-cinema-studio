"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const worker = fs.readFileSync("worker/src/index.js", "utf8");

test("worker has no paid AI provider credentials or API endpoints", () => {
  for (const forbidden of [
    "ANTHROPIC_API_KEY",
    "OPENAI_API_KEY",
    "META_API_KEY",
    "api.anthropic.com",
    "api.openai.com",
    "api.meta.ai",
    "muse-video-2.0",
  ]) {
    assert.equal(worker.includes(forbidden), false, forbidden);
  }
});

test("video route fails closed when the free Hugging Face token is absent", () => {
  assert.match(worker, /if \(!env\.HF_TOKEN\) return json\(\{ ok: false, error: "No free video provider configured; no paid fallback is permitted\."/);
  assert.match(worker, /fallback: "cinematic_stills"/);
});
