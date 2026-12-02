---
name: lyra-svelte
description: "Implement Svelte component state, bindings, effects, and SSR-compatible UI."
---

# Svelte

## Inspect the project

Identify the Svelte version and whether the touched component uses runes or legacy syntax. Locate SvelteKit boundaries and check when code executes on the server.

## Implementation practices

- Use the active reactivity model consistently. Keep derived data in derived state and reserve effects for synchronization that requires it.
- Place state with its owner. Guard browser-only APIs in SSR, clean up resource subscriptions, and avoid shared server state that can leak between requests.
- Use the framework's event and binding conventions for the installed version. Keep forms accessible with labels, error feedback, and keyboard support.

## Guardrails and trade-offs

- Treat raw HTML as trusted only after approved sanitization. Keep private environment variables and access controls server-side.
- Review keyed list identity, navigation, and hydration when changing async data. Measure generated output before performance tuning.

## Decisions to check

Use SvelteKit server-only modules, load functions, and form actions according to the version installed. Verify that serialized page data is appropriate for users to see. Keep optimistic UI updates reversible when server actions reject changes.

## Review scenario

For a component with remote options, verify that changing the selected filter renders the latest response and that unmounting releases pending work.

## Verification

Run the project's Svelte compiler checks and tests. Exercise interactive behavior and SSR hydration when applicable.

## Reference

- [Svelte documentation](https://svelte.dev/docs/svelte/overview)
