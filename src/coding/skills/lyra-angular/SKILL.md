---
name: lyra-angular
description: "Implement Angular components, services, forms, and routing within project conventions."
---

# Angular

## Inspect the project

Check the installed Angular version, standalone versus NgModule conventions, RxJS and signals usage, and the configured compiler and test runner.

## Implementation practices

- Keep components focused on presentation and composition. Move shared business rules into the existing service layer, and scope providers to the intended lifetime.
- Use the project's form model and surface validation accessibly. Keep template bindings predictable and track list identity explicitly.
- Use supported subscription cleanup and cancel stale requests as needed. Treat route guards as UI navigation controls and enforce permission checks at the API.

## Guardrails and trade-offs

- Keep Angular's template sanitization in place. Review any bypass with the existing trust policy, and keep untrusted content out of trusted HTML and resource URLs.
- Prefer current project patterns over adopting new Angular primitives within an unrelated change. Measure change detection and bundle effects before performance refactors.

## Decisions to check

Use the official upgrade guidance for version-specific migrations. Keep subscriptions, signals, and forms aligned with the existing design instead of mixing state models inside one view. Exercise server authorization separately from guarded routes.

## Review scenario

For an edit form, verify validation errors, pending submit state, server errors, and navigation away during a request.

## Verification

Run compiler checks, the relevant component or service tests, and a production build when routes or dependency boundaries change.

## Reference

- [Angular documentation](https://angular.dev/style-guide)
