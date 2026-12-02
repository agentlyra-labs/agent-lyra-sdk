---
name: lyra-react
description: "Audit component ownership, state, effects, and accessible interactions in React applications."
---

# React

## Inspect the project

Read the installed React version, rendering framework, Strict Mode setup, and Hooks lint rules before changing a component. Trace the owning component, props, async data source, and user-visible states.

## Implementation practices

- Keep render pure. Update objects and arrays immutably, use stable domain keys in lists, and call Hooks at the top level of React components and custom Hooks.
- Derive filtered or formatted values during rendering. Keep transient state near the component that owns it and lift shared state to the nearest common owner. Use a reducer when transitions must stay consistent.
- Put user-triggered work in event handlers. Use Effects for synchronization with external systems, include reactive dependencies, and clean up subscriptions, timers, and obsolete requests.

## Guardrails and trade-offs

- Use semantic elements, accessible names, and predictable focus. Cover keyboard interaction and announce asynchronous changes when the UI needs to communicate them.
- Keep secrets and authorization decisions on the server. Sanitize HTML using the project's approved sanitizer before any raw HTML rendering. Measure slow renders with the Profiler before adding memoization.

## Decisions to check

When the same component switches between records, decide whether state should persist or reset. Use a stable record key when remounting reflects the product behavior. Place error boundaries around independently recoverable UI and handle event or request errors at their source. Verify the fast path before introducing transitions, Suspense, or memoization.

## Review scenario

For a search panel, derive the visible rows from the query and dataset. When the query fetches remotely, cover rapid typing followed by an older response and confirm the latest query wins.

## Verification

Run the project's lint and component tests. Cover loading, empty, error, success, keyboard behavior, and state transitions. Check hydration in SSR applications and measure any claimed performance change.

## Reference

- [React documentation](https://react.dev/reference/rules)
