# D1 Schema Reconciliation — Test Environment Only

## Safety status

- Test database: `kemet-cinema-db-test`
- Test D1 ID: `a4a50150-8c95-436b-babb-305f214d0352`
- Test KV ID: `2e823775a1704d02a310e82dbe45f0a0`
- Production database and Worker are out of scope.
- No Wrangler command, D1 query, migration, KV write, or deployment was run by this audit.
- **Do not apply any migration yet.**

## Schema reported as already present in the test database

The project owner reported the following existing schema and tests on 2026-12-25. This is a report, not a live schema introspection performed in this repository review.

### `jobs`

Reported columns:
- `id`
- `title`
- `owner`
- `stage`
- `percent`
- `done`
- `eta_min INTEGER DEFAULT 0`
- `video_url TEXT`
- `version` (added in the later concurrency test)

The precise SQL types, nullability, primary-key declaration, defaults for the other fields, indexes, and foreign keys have not yet been independently verified.

### `productions`

Reported columns:
- `id`
- `owner`
- `title`
- `prompt`
- `status`
- `episodes INTEGER DEFAULT 1`
- `result_url TEXT`
- `version` (added in the later concurrency test)

The precise SQL types, nullability, primary-key declaration, defaults for the other fields, indexes, and foreign keys have not yet been independently verified.

### `kv_migration_log`

Reported columns:
- `id`
- `source_key`
- `target_table`
- `target_id`
- `status`
- `attempts`
- `last_error`
- `created_at`
- `updated_at`

A trigger that updates `updated_at` was also reported. Its exact name and SQL definition are not yet verified.

## Concurrency behavior already tested by the owner

Both `jobs` and `productions` have an increasing `version` field. An update is accepted only when the incoming version is greater than the stored version. A test confirmed that `completed` version 5 was not overwritten by a stale `processing` version 3.

The final SQL still needs complete, table-specific guarded UPSERT statements. For each table, use its own target table name in the comparison, for example:

```sql
ON CONFLICT(id) DO UPDATE SET
  status = excluded.status,
  version = excluded.version
WHERE excluded.version > productions.version;
```

This is an illustrative fragment, not a complete production UPSERT. Preserve the previously agreed nullable-field behavior with `COALESCE` only after reviewing the exact column semantics. Never overwrite a newer stored version with an older retry.

## Why the checked-in migration is unsafe to apply

`worker/migrations/0001_init.sql` currently describes a different application schema:
- It creates `jobs` with `user_id`, `eta_minutes`, and no reported `owner`, `done`, `eta_min`, `video_url`, or `version` shape.
- It does not create `productions` or `kv_migration_log`.
- It adds an index expecting `jobs(user_id, updated_at)`, while the reported existing `jobs` shape does not establish that either column exists.
- It creates users, sessions, projects, and daily_usage tables that have not been reconciled with the existing test database.

Because `CREATE TABLE IF NOT EXISTS` does not add missing columns to an existing table, running this file against the reported test schema could fail partway through. It must not be treated as an upgrade migration.

## Required read-only schema inspection

Before designing migration `0002`, capture the exact test database schema using read-only queries:

```sql
SELECT type, name, tbl_name, sql
FROM sqlite_master
WHERE type IN ('table', 'index', 'trigger')
ORDER BY type, name;

PRAGMA table_info('jobs');
PRAGMA table_info('productions');
PRAGMA table_info('kv_migration_log');

PRAGMA index_list('jobs');
PRAGMA index_list('productions');
PRAGMA foreign_key_list('jobs');
PRAGMA foreign_key_list('productions');

SELECT * FROM d1_migrations ORDER BY id;
```

If the migration-history table is absent, record that fact; do not create it manually during inspection.

## Gate before any migration

1. Obtain the exact read-only outputs above from the test D1 database.
2. Compare them with the checked-in migration history and the reported schema.
3. Write an additive migration that handles the actual current schema, including both version columns and required indexes/triggers.
4. Add SQL-level regression tests for stale-version rejection and nullable retry behavior.
5. Run tests against a disposable local SQLite fixture first.
6. Only after a separate explicit approval, consider applying the reviewed migration to the test D1 database. Never target production.

## Current application consequence

Cloud jobs remain fail-closed until server-side authentication and owner-bound queries are implemented against the reconciled schema. Do not trust an `owner` value supplied by browser JavaScript as identity.
