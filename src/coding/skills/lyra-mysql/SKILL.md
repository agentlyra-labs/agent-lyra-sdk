---
name: lyra-mysql
description: "Design and review MySQL query paths, schemas, transactions, and migrations."
---

# MySQL

## Inspect the project

Check server version, storage engine, SQL mode, collation, and replication topology. Determine representative data distribution and existing constraints.

## Implementation practices

- Use explicit types and defaults, and parameterize query values. Review case sensitivity, time zone handling, and how nulls affect uniqueness and filters.
- Match composite indexes to query filters and ordering. Review EXPLAIN and real workload measurements before accepting an index change.
- Check transaction isolation and lock acquisition order. Handle deadlocks and transient conflicts with bounded retries where operations are safe to repeat.

## Guardrails and trade-offs

- Verify online DDL support and expected lock behavior for the installed version. Rehearse schema changes on representative data and plan deploy ordering.
- Use least-privilege credentials and approved backup and restore plans. Protect the data used for migration rehearsals and query analysis.

## Decisions to check

Check differences between development and production collation, SQL mode, and timezone before assuming equality or ordering semantics. Verify that generated columns and indexes are supported by the deployed version. Treat auto-increment values as identifiers without encoding chronological guarantees.

## Review scenario

For a backfill, use stable key-based batches and record progress. Check the query plan and concurrent updates before enabling the operation at scale.

## Verification

Run integration tests for constraints and concurrent writes. Verify old and new readers, migration recovery, and replication impact when relevant.

## Reference

- [MySQL documentation](https://dev.mysql.com/doc/)
