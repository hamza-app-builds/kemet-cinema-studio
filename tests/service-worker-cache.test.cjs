"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

test("service worker recognizes static asset extensions", () => {
  const source = fs.readFileSync("sw.js", "utf8");
  assert.ok(source.includes(String.raw\`!/\.(?:css|js|mjs|json|webmanifest|svg|png|jpe?g|webp|gif|woff2?)$/i\`));
  const assetPattern = /\.(?:css|js|mjs|json|webmanifest|svg|png|jpe?g|webp|gif|woff2?)$/i;
  for (const path of ["/app.js", "/styles.css", "/icons/icon.svg", "/manifest.webmanifest"]) assert.equal(assetPattern.test(path), true, path);
  for (const path of ["/api/jobs", "/account/profile", "/downloads/movie.mp4"]) assert.equal(assetPattern.test(path), false, path);
});

test("service worker detects private and no-store cache directives", () => {
  const source = fs.readFileSync("sw.js", "utf8");
  assert.ok(source.includes(String.raw\`!/\b(?:private|no-store)\b/i\`));
  const privatePattern = /\b(?:private|no-store)\b/i;
  for (const value of ["private", "no-store", "max-age=0, private", "NO-STORE"]) assert.equal(privatePattern.test(value), true, value);
  assert.equal(privatePattern.test("public, max-age=3600"), false);
});
