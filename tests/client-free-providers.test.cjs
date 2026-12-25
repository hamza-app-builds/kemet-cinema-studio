"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const accounts = fs.readFileSync("js/cinema-accounts.js", "utf8");
const ui = fs.readFileSync("js/cinema-v5-ui.js", "utf8");

test("client exposes only documented free-tier text providers", () => {
  assert.match(accounts, /id: "gemini".*Free tier/);
  assert.match(accounts, /id: "groq".*Free plan/);
  assert.match(accounts, /id: "openrouter".*Free models only/);
  assert.doesNotMatch(accounts, /id: "worker"|id: "cf_token"|id: "hf_token"/);
});

test("browser never silently calls the production Worker", () => {
  assert.doesNotMatch(accounts, /kemet-cinema-worker\.hessatakhamza\.workers\.dev/);
  assert.doesNotMatch(accounts, /getProviderValue\("worker"\)/);
  assert.doesNotMatch(accounts, /\$\{workerUrl\}\/api\/(plan|image)/);
});

test("OpenRouter is pinned to its free-only router and never accepts a caller model", () => {
  assert.match(accounts, /model: "openrouter\/free"/);
  assert.doesNotMatch(accounts, /model:\s*(opts|options|promptText|_opts)\./);
});

test("free-provider keys are local BYOK and no paid fallback is configured", () => {
  assert.match(accounts, /getProviderValue\("gemini"\)/);
  assert.match(accounts, /getProviderValue\("groq"\)/);
  assert.match(accounts, /getProviderValue\("openrouter"\)/);
  assert.match(accounts, /لا ترقي الحساب إلى Developer/);
  assert.match(accounts, /لا تربط Billing/);
  assert.match(ui, /لا يوجد fallback مدفوع/);
});

test("image generation does not fall back to a metered service", () => {
  assert.match(accounts, /IMAGE_PROVIDER_NOT_CONFIGURED/);
  assert.doesNotMatch(accounts, /kemet-cinema-worker\.hessatakhamza\.workers\.dev/);
});

test("provider quota UI does not invent Gemini or Groq daily ceilings", () => {
  assert.match(accounts, /dailyLimit: null/);
  assert.match(ui, /q\.remaining === null \? "حسب حد المزود"/);
});
