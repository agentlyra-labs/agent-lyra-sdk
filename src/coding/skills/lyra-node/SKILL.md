---
name: lyra-node
description: "Implement Node.js services, CLIs, and modules with predictable I/O and lifecycle behavior."
---

# Node.js

## Inspect the project

Check engines, module format, package exports, lockfile, and start command. Trace ownership of timers, sockets, subprocesses, and streams affected by the change.

## Implementation practices

- Use asynchronous I/O in request paths and honor stream backpressure. Bound batch concurrency, body sizes, and request duration. Propagate cancellation to downstream calls where supported.
- Keep CommonJS and ESM boundaries compatible with supported runtimes. Validate configuration once at startup and use the existing logger and structured error conventions.
- Close owned resources on success, failure, and shutdown. Drain in-flight work with a bounded deadline and ensure fatal startup errors reach the process exit status.

## Guardrails and trade-offs

- Pass subprocess arguments as an array and validate paths and input. Keep tokens out of command arguments and logs when a secure input mechanism exists.
- Avoid retrying writes without an idempotency guarantee. Use bounded retries for transient failures and measure event-loop delay when diagnosing latency.

## Decisions to check

Prefer existing runtime primitives for abort signals, streams, and filesystem operations. When writing project files, use exclusive creation for new files or an atomic replace for owned files. Handle process signals at the entry point and keep reusable modules free of process-wide side effects.

## Review scenario

For a streaming export, check slow consumers, mid-stream disconnects, and cleanup of temporary files instead of testing only tiny successful responses.

## Verification

Run the existing lint and tests on the supported Node versions. Verify the entry point, failure exit codes, cancellation, shutdown, and published import paths where relevant.

## Reference

- [Node.js documentation](https://nodejs.org/docs/latest/api/)
