---
name: lyra-dbt
description: "Implement dbt models, tests, documentation, and incremental changes safely."
---

# dbt

## Inspect the project

Check the dbt adapter and version, model selectors, environments, macro conventions, and target warehouse. Trace source lineage and grain.

## Implementation practices

- Use ref and source for declared dependencies. Define each model's grain, key, and expected null behavior and document resulting columns where relevant.
- Choose materialization based on workload. For incremental models, account for late data, repeated inputs, schema changes, and backfill semantics.
- Add focused uniqueness, not-null, relationship, or domain tests based on model invariants. Check freshness when delay affects consumers.

## Guardrails and trade-offs

- Use development schemas and synthetic or approved datasets. Review credential scope and avoid running broad backfills or full refreshes by default.
- Measure query cost and affected downstream models. Review compatibility for consumers and handle sensitive fields according to existing governance.

## Decisions to check

Separate model unit behavior from warehouse-level data tests when the project's dbt version supports both. Review model contracts or exposures where downstream consumers depend on them. Estimate execution and warehouse cost before expanding selectors.

## Review scenario

For an incremental model, verify an initial build, late-arriving data, duplicate input, and a rerun against the same data.

## Verification

Compile and build the affected selector in a test target. Inspect test results, lineage, and representative row counts before rollout.

## Reference

- [dbt documentation](https://docs.getdbt.com/docs/build/data-tests)
