---
name: lyra-rust
description: "Implement Rust crates with sound ownership, stable contracts, and targeted verification."
---

# Rust

## Inspect the project

Read Cargo.toml, workspace features, edition, minimum supported Rust version, and CI feature combinations.

## Implementation practices

- Use ownership and borrowing that express the intended lifetime. Prefer explicit Results for recoverable failures and preserve useful error context.
- Keep unsafe blocks small and justified by documented invariants. Reuse safe library APIs where they meet the task, and avoid unchecked external input assumptions.
- Bound asynchronous work and account for cancellation. Keep blocking operations outside async executors unless routed through appropriate mechanisms.

## Guardrails and trade-offs

- Review dependencies, feature unification, and platform support. Avoid exposing private values through Debug output or error messages.
- Maintain public types, feature gates, and serialization compatibility. Benchmark a targeted workload before claiming an optimization.

## Decisions to check

Choose synchronization primitives that match contention and blocking behavior. Confirm that holding resources across await points is intentional. For a public crate, verify defaults and optional feature combinations before changing shared dependencies.

## Review scenario

For a parser change, test malformed and truncated inputs, bounds, and behavior on expected valid forms without relying on panic paths.

## Verification

Run cargo fmt checks, project Clippy settings, and tests for relevant features and targets. Verify the minimum supported compiler where required.

## Reference

- [Rust documentation](https://doc.rust-lang.org/book/)
