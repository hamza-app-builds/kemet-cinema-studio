"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const accounts = fs.readFileSync("js/cinema-accounts.js", "utf8");
const audio = fs.readFileSync("js/cinema-audio.js", "utf8");
const ui = fs.readFileSync("js/cinema-v5-ui.js", "utf8");
const worker = fs.readFileSync("worker/src/index.js", "utf8");
const app = fs.readFileSync("js/app.js", "utf8");

test("Azure Speech F0 Egyptian voices are pinned to Salma and Shakir", () => {
  assert.match(accounts, /id: "azure_speech"/);
  assert.match(accounts, /500,000 حرف شهريًا/);
  assert.match(audio, /ar-EG-SalmaNeural/);
  assert.match(audio, /ar-EG-ShakirNeural/);
  assert.match(audio, /tts\.speech\.microsoft\.com\/cognitiveservices\/v1/);
  assert.match(audio, /Ocp-Apim-Subscription-Key/);
});

test("Azure speech accepts only local BYOK region and key configuration", () => {
  assert.match(audio, /getProviderValue\?\.\("azure_speech"\)/);
  assert.match(audio, /azureRegion/);
  assert.match(audio, /azureKey/);
  assert.match(audio, /recordQuotaUse\?\.\("azure_speech", clean\.length\)/);
});

test("Cloudflare image generation is pinned to FLUX.2 Klein 4B and explicit Workers Free opt-in", () => {
  assert.match(accounts, /id: "cloudflare_ai"/);
  assert.match(accounts, /parts\[0\] !== "FREE"/);
  assert.match(accounts, /@cf\/black-forest-labs\/flux-2-klein-4b/);
  assert.match(accounts, /CLOUDFLARE_QUOTA_EXHAUSTED/);
  assert.doesNotMatch(accounts, /flux-2-dev|flux-2-klein-9b/);
});

test("Cloudflare image quota is estimated in Neurons and output dimensions preserve supported aspect ratios", () => {
  assert.match(accounts, /dailyLimit: 10000, unit: "Neuron"/);
  assert.match(accounts, /Math\.min\(1920/);
  assert.match(accounts, /Math\.max\(1, \(width \* height\) \/ \(1024 \* 1024\)\)/);
  assert.match(accounts, /recordQuotaUse\("cloudflare_ai", neurons\)/);
});

test("media setup UI warns against paid Cloudflare plans and keeps credentials device-local", () => {
  assert.match(ui, /Workers Free فقط/);
  assert.match(ui, /مفاتيح BYOK تُحفظ على جهازك/);
  assert.match(ui, /لا يوجد fallback مدفوع/);
});

test("Azure Speech SSML includes the required synthesis namespace", () => {
  assert.match(audio, /xmlns="http:\/\/www\.w3\.org\/2001\/10\/synthesis"/);
});

test("Azure Speech uses a serialized conservative per-tab F0 request guard", () => {
  assert.match(audio, /azureSpeechRequests\.length >= 18/);
  assert.match(audio, /azureSpeechQueue/);
  assert.match(audio, /await reserveAzureSpeechRequest\(\)/);
});

test("cloud video inference remains disabled; local browser video export remains available", () => {
  assert.match(worker, /FREE_PROVIDER_NOT_VERIFIED/);
  assert.match(app, /MediaRecorder|renderToVideoElBtn/);
});
