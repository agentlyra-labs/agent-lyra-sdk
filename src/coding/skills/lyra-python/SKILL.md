---
name: lyra-python
description: "Implement and verify Python modules, packages, CLIs, and service code."
---

# Python

## Inspect the project

Read pyproject.toml, the supported interpreter range, packaging layout, and test tools. Locate the public entry point and any sync or async contract.

## Implementation practices

- Use context managers for owned resources and narrow exception handlers at meaningful boundaries. Preserve tracebacks for diagnostics while presenting safe errors to callers.
- Keep defaults free of shared mutable state. Use explicit encodings for text and pathlib for paths. Validate external inputs even when static annotations are present.
- Keep blocking operations outside async request paths. Prefer bounded concurrency and make cleanup reliable when a task is cancelled.

## Guardrails and trade-offs

- Use an isolated environment and repository-approved dependency sources. Keep credentials outside fixtures, package artifacts, logs, and command history.
- Use precise type annotations at module boundaries. Reuse project formatters and linters, and document changes to import paths, CLI arguments, or returned values.

## Decisions to check

Inject clocks, paths, and clients at boundaries where tests need determinism. Avoid import-time network or filesystem work. When publishing a package, compare the wheel contents against the declared public interfaces and verify resources from the installed package.

## Review scenario

For a new CLI option, test the installed module, a path with spaces, an invalid argument, and the exit code produced on failure.

## Verification

Run the configured unit tests, type checker, and linter. For packaging changes, build the wheel and run a smoke check from a fresh install.

## Reference

- [Python documentation](https://docs.python.org/3/)
