"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const migration = fs.readFileSync("worker/migrations/0001_init.sql", "utf8");
const readiness = fs.readFileSync("worker/D1_SCHEMA_RECONCILIATION.md", "utf8");

test("unreconciled initial migration is explicitly non-runnable", () => {
  assert.match(migration, /^-- LEGACY DRAFT — DO NOT APPLY\./);
  assert.match(migration, /worker\/D1_SCHEMA_RECONCILIATION\.md/);
  assert.doesNotMatch(migration, /wrangler d1 migrations apply/);
});

test("schema reconciliation records reported jobs and productions fields", () => {
  for (const field of ["eta_min", "video_url", "done", "episodes", "result_url", "version", "kv_migration_log"]) {
    assert.ok(readiness.includes(field), field);
  }
  assert.match(readiness, /completed.{0,20}version 5/);
  assert.match(readiness, /processing.{0,20}version 3/);
});

test("schema reconciliation blocks production migration and requires read-only introspection", () => {
  assert.match(readiness, /Never target production/);
  assert.match(readiness, /sqlite_master/);
  assert.match(readiness, /PRAGMA table_info/);
  assert.match(readiness, /d1_migrations/);
  assert.match(readiness, /Do not apply any migration yet/);
});
