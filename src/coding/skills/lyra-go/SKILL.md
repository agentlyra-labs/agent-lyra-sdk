---
name: lyra-go
description: "Implement Go packages and services with predictable cancellation, errors, and concurrency."
---

# Go

## Inspect the project

Check go.mod, workspace membership, toolchain version, build tags, and the project's package boundaries.

## Implementation practices

- Pass context through call chains that perform I/O. Propagate deadlines, call cancellation functions, and close bodies or files at the owning layer.
- Wrap errors where context matters and preserve errors.Is or errors.As behavior for callers. Avoid panics for expected invalid inputs or transient failures.
- Bound concurrent work. Define goroutine ownership and channel closure clearly, and ensure workers can exit on cancellation.

## Guardrails and trade-offs

- Set explicit HTTP server and client timeouts where appropriate. Validate inputs and avoid logging tokens, request bodies, or private configuration.
- Keep exported interfaces narrow and control dependencies. Use metrics and profiles before optimizing allocation or concurrency.

## Decisions to check

Prefer a clear owner for synchronization and thresholds over introducing an unbounded abstraction. When changing an exported interface, test representative downstream call sites. Run the race detector for concurrency changes on a supported target.

## Review scenario

For a worker pool, test cancellation with pending work, an error from one worker, and completion without leaked goroutines.

## Verification

Run gofmt, go test, and applicable race checks and vet commands. Verify the supported platform and build tags for platform-specific changes.

## Reference

- [Go documentation](https://go.dev/doc/effective_go)
