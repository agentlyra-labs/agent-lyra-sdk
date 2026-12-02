---
name: lyra-typescript
description: "Maintain TypeScript contracts and type safety at module and runtime boundaries."
---

# TypeScript

## Inspect the project

Read the active tsconfig, project references, module resolution, and supported target. Identify which interfaces are public and which data originates outside the type system.

## Implementation practices

- Represent unvalidated data as unknown and narrow it with runtime checks or the existing schema library. Use discriminated unions for distinct states and exhaustive checks for critical variants.
- Model absence deliberately. Preserve null, undefined, and omitted fields where callers distinguish them. Use generics where they retain relationships between inputs and outputs.
- Prefer local inference and descriptive types. Keep assertions narrow and justified. Avoid broad any, non-null assertions on external input, and disabling repository checks to satisfy the compiler.

## Guardrails and trade-offs

- Validate network, storage, and environment values at their boundary. Confirm serialization, platform support, and module behavior separately from static type checking.
- Use type-only imports where appropriate. Review emitted declarations and preserve compatibility of public signatures and package exports.

## Decisions to check

Use satisfies when checking an object against a contract while preserving its inferred shape. For public libraries, exercise consumer imports with the same module resolution modes you claim to support. Verify runtime merging or type erasure before treating a declaration change as behavior-preserving.

## Review scenario

For API results, validate the response then represent loading, success, and failure as distinct states. Test what happens when the backend adds a field or omits a required one.

## Verification

Run the project's type check and tests. Verify consumer compilation and package exports for public API changes, and exercise malformed runtime values through a real entry point.

## Reference

- [TypeScript documentation](https://www.typescriptlang.org/docs/handbook/intro.html)
