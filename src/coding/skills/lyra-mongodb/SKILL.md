---
name: lyra-mongodb
description: "Design and review MongoDB schemas, indexes, queries, and migrations."
---

# MongoDB

## Inspect the project

Inspect server version, replica or sharding topology, driver behavior, and actual query shapes. Identify document ownership, cardinality, and existing field versions.

## Implementation practices

- Embed data read and bounded together. Reference data with independent lifecycles or unbounded growth. Define authoritative fields and required invariants.
- Use indexes that match real filters and sorts. Verify explain output with representative cardinality and record index build and write costs.
- Use explicit field filters and structured queries. Scope writes by authenticated ownership, validate input, and limit privileges of app and migration accounts.

## Guardrails and trade-offs

- Use single-document atomic operators for local invariants. Use transactions for cross-document invariants with explicit retry and idempotency behavior.
- Roll out schema changes with compatible readers and writers first, then a resumable backfill. Plan uniqueness checks before index enforcement and protect production data during rehearsal.

## Decisions to check

Distinguish missing from null as a schema decision. Store dates and query keys with consistent BSON types and exercise filters against historical documents. Inspect index selectivity and avoid loading large arrays to filter them in application memory.

## Review scenario

For tenant-scoped uniqueness, confirm existing duplicates are resolved and verify the compound key prevents a second record only within the same tenant.

## Verification

Test representative existing documents, concurrent writes, and rollback compatibility with synthetic data. Check query plans, migration checkpoints, and operational impact.

## Reference

- [MongoDB documentation](https://www.mongodb.com/docs/manual/core/data-modeling-introduction/)
