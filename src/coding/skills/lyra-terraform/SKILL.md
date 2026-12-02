---
name: lyra-terraform
description: "Review Terraform modules, provider versions, state, and infrastructure plans."
---

# Terraform

## Inspect the project

Read Terraform and provider constraints, lockfile, backend, state layout, and environment conventions. Confirm the intended workspace and target before planning.

## Implementation practices

- Keep reusable module inputs typed and documented. Use stable instance keys and review address moves when refactoring existing resources.
- Preserve state compatibility and use the approved remote backend and locking. Avoid broad targeted operations as a normal workflow.
- Treat plans and state as sensitive artifacts. Limit provider credentials and keep raw state and plan files out of commits and casual logs.

## Guardrails and trade-offs

- Inspect the plan for replacements, deletions, permission changes, and cost. Apply only under the project's established authority for the target environment.
- Plan dependency order, drift handling, and rollback for high-impact changes. Know which provider operations require recovery beyond reverting code.

## Decisions to check

Separate plans for unrelated environments and verify the selected backend before reading or changing state. Review provider aliases and module propagation when operating across accounts. Treat a rollback as another reviewed plan when actual infrastructure has changed.

## Review scenario

For a module rename, use reviewed address moves where appropriate and confirm the plan retains the existing resources rather than recreating them.

## Verification

Run fmt and validate. Review a plan in the intended environment, record important resource changes, and verify outputs only after an authorized apply.

## Reference

- [Terraform documentation](https://developer.hashicorp.com/terraform/language)
