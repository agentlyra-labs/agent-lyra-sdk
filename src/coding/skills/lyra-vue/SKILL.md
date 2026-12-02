---
name: lyra-vue
description: "Implement and review Vue components, composables, reactivity, and accessible UI."
---

# Vue

## Inspect the project

Check the Vue major version, Options or Composition API convention, router, state library, and SSR mode. Trace the currently owned state and emitted events.

## Implementation practices

- Use computed values for derived data and watchers for side effects. Declare props and emits, keep props immutable, and use stable list keys.
- Keep composables focused and clean up subscriptions and obsolete requests. Preserve reactivity when destructuring according to the installed version and API.
- Use accessible names and semantic controls. Cover keyboard, focus, and state transitions in component tests.

## Guardrails and trade-offs

- Treat HTML passed to v-html as a privileged output. Keep sensitive data and permission enforcement on the server. Validate inputs at the service boundary.
- Measure rendering and bundle costs before optimizing. Keep shared state scoped to the features that own it.

## Decisions to check

Scope watchers to the values that affect work and clean them up on invalidation where applicable. For SSR, keep mutable stores scoped to the request. Test emitted contracts directly when a parent integrates with a reusable component.

## Review scenario

For a filter panel, assert the emitted change and rendered result after a prop update, including pending and empty states.

## Verification

Run the project's lint, type check, and component tests. Verify hydration for SSR and route transitions when changing shared UI.

## Reference

- [Vue documentation](https://vuejs.org/guide/best-practices/performance.html)
