---
name: lyra-playwright
description: "Write, stabilize, and review Playwright browser tests and CI diagnostics."
---

# Playwright

## Inspect the project

Read the installed Playwright version, test configuration, fixtures, browser projects, base URL, and CI artifact policy. Identify the user journey and the smallest appropriate test layer.

## Implementation practices

- Use role and accessible-name locators, labels, or explicit test IDs. Scope locators where similar elements repeat and use web-first assertions over visible outcomes.
- Give each test isolated data and browser state. Put setup and teardown in fixtures, use unique data for parallel tests, and control external dependencies at the appropriate boundary.
- Wait for the behavior under test. Avoid fixed sleeps and broad timeout increases. Keep assertions specific enough to diagnose the failing expectation.

## Guardrails and trade-offs

- Protect storage state, tokens, and test user credentials. Use test environments and synthetic data. Review screenshots, traces, and videos before sharing.
- Run targeted tests while editing and test relevant browsers when behavior differs. Use traces to distinguish stale locators, unintended requests, shared state, and application failures.

## Decisions to check

Use test fixtures to configure deterministic backend state rather than repeating UI login in every setup. Cover browser behavior at critical boundaries and keep cheaper logic tests at the unit or integration layer. If a test retries, record and diagnose the original failure before declaring it reliable.

## Review scenario

For an asynchronous save, assert the resulting confirmation or persisted state. Run the scenario repeatedly with parallel workers to detect state leakage.

## Verification

Run focused and representative cross-browser tests with the repository runner. Review traces on failures, verify retry outcomes, and report skipped environments.

## Reference

- [Playwright documentation](https://playwright.dev/docs/best-practices)
