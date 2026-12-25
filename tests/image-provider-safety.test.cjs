"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const worker = fs.readFileSync("worker/src/index.js", "utf8");

test("cloud image generation remains fail-closed until a no-charge provider is proven", () => {
  assert.match(worker, /if \(url\.pathname === "\/api\/image" && request\.method === "POST"\)/);
  assert.match(worker, /code: "GENERATION_PAUSED"/);
  assert.match(worker, /Cloud image generation is paused to prevent unexpected charges/);
});

test("worker does not call retired Pollinations Classic or balance-backed Pollinations APIs", () => {
  assert.equal(worker.includes("image.pollinations.ai"), false);
  assert.equal(worker.includes("gen.pollinations.ai"), false);
  assert.equal(worker.includes("POLLINATIONS_API_KEY"), false);
});

test("worker image route has no unverified model or provider fallback", () => {
  assert.equal(/env\.AI\.run\s*\(/.test(worker), false);
  assert.equal(/fetch\([^\n]*(pollinations|huggingface|generativelanguage)/i.test(worker), false);
});
