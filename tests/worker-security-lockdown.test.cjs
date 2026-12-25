"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const worker = fs.readFileSync("worker/src/index.js", "utf8");

test("job API fails closed until server-side authentication and ownership checks exist", () => {
  const routeStart = worker.indexOf('if (url.pathname === "/api/jobs"');
  const routeEnd = worker.indexOf('if (url.pathname === "/api/quota")', routeStart);
  assert.notEqual(routeStart, -1);
  assert.notEqual(routeEnd, -1);
  const route = worker.slice(routeStart, routeEnd);
  assert.match(route, /AUTH_REQUIRED/);
  assert.match(route, /}, 503\)/);
  assert.doesNotMatch(route, /searchParams\.get\("owner"\)|String\(b\.owner/);
});

test("arbitrary remote URL proxy is disabled until SSRF protections exist", () => {
  const routeStart = worker.indexOf('if (url.pathname === "/api/proxy-fetch"');
  const routeEnd = worker.indexOf('return json({ ok: false, code: "NOT_FOUND"', routeStart);
  assert.notEqual(routeStart, -1);
  assert.notEqual(routeEnd, -1);
  const route = worker.slice(routeStart, routeEnd);
  assert.match(route, /URL_FETCH_DISABLED/);
  assert.match(route, /}, 503\)/);
  assert.doesNotMatch(route, /await fetch\(target\)/);
});
