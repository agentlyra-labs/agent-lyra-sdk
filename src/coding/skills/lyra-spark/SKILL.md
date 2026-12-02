---
name: lyra-spark
description: "Implement Spark batch and streaming transformations with predictable correctness and resource use."
---

# Apache Spark

## Inspect the project

Check Spark version, execution mode, cluster runtime, source and sink formats, and job scheduling. Define schema, grain, and ownership at each boundary.

## Implementation practices

- Use explicit schema and null handling. Prefer Spark SQL and built-in expressions where they preserve semantics and optimize well.
- Inspect joins, shuffle, skew, and partitions using an execution plan and metrics. Avoid collecting unbounded datasets to the driver.
- Choose output strategy deliberately. For reruns, define idempotency and handle partial outputs according to sink capabilities.

## Guardrails and trade-offs

- For streaming, document event-time and watermark assumptions, checkpoint ownership, and behavior on restarts. Scope data access and protect sensitive data in samples and logs.
- Rehearse schema evolution and backfills on representative small data and review checkpoint or table compatibility before deployment.

## Decisions to check

Record which upstream and downstream schemas are compatible with the change. Inspect partition counts, skew, and runtime evidence before tuning executor resources. Verify replay from checkpoints with isolated test input when changing streaming jobs.

## Review scenario

For a join with skewed keys, check unmatched rows, duplicate keys, nulls, and partition skew before changing join strategy.

## Verification

Run deterministic local tests with edge-case fixtures and inspect a representative execution plan. Verify output partitions, rerun behavior, and operational metrics.

## Reference

- [Apache Spark documentation](https://spark.apache.org/docs/latest/)
