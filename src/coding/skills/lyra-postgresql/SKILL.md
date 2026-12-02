---
name: lyra-postgresql
description: "Design PostgreSQL schemas, queries, indexes, and low-risk migrations."
---

# PostgreSQL

## Inspect the project

Check the deployed PostgreSQL version, schema, existing constraints, query patterns, and migration tool. Inspect data volume and transaction durations.

## Implementation practices

- Use types and database constraints for critical invariants. Parameterize values and allowlist dynamic identifiers. Scope access at the application and database boundaries as designed.
- Choose indexes based on actual filters, joins, and sort order. Compare representative plans and consider write amplification and storage cost.
- Choose transaction isolation for the invariant. Handle serialization conflicts with a bounded retry of the whole transaction when appropriate.

## Guardrails and trade-offs

- Plan lock durations, backfills, validation, and rollout order. Keep old and new application versions compatible during deploys and use resumable batches for large data changes.
- Review privileges, backups and restoration, and observability of long queries or replication lag. Run execution-plan analysis that executes statements only in an appropriate environment.

## Decisions to check

Keep long transactions out of deploy paths. Check whether the migration tool wraps every statement in a transaction before choosing concurrent index operations. If a rollback can lose data, document recovery with verified backups and rehearse using a copy.

## Review scenario

For a required column on a busy table, rehearse adding a compatible column, filling existing rows in batches, validating the invariant, and enforcing it after writers are ready.

## Verification

Verify migrations on representative test data. Check old and new readers, query plans, concurrent writes, and recovery steps before a rollout.

## Reference

- [PostgreSQL documentation](https://www.postgresql.org/docs/current/)
