---
name: lyra-flutter
description: "Implement Flutter widgets, navigation, state, and platform integrations."
---

# Flutter

## Inspect the project

Check SDK constraints, dependency versions, repository state-management conventions, supported devices, and existing tests.

## Implementation practices

- Keep build methods free of side effects and isolate state changes with the current architecture. Use stable keys when item identity affects state.
- Release controllers and subscriptions in the owning lifecycle. Check mounted state when async work returns before using disposed widget context.
- Use semantic labeling and support text scaling, keyboard interaction, and varying screen sizes. Handle offline and accessibility states in the UI.

## Guardrails and trade-offs

- Protect private values in storage and logs. Validate permissions and platform-channel inputs, and handle unavailable integrations gracefully.
- Measure frame performance and widget rebuilds before optimization. Keep expensive work off frame-sensitive execution where appropriate.

## Decisions to check

Keep semantic labels, focus traversal, and responsive breakpoints aligned with the feature design. Use golden tests selectively for stable rendering contracts and widget tests for behavior. Rehearse platform integration behavior on each affected target.

## Review scenario

For an async form, test disabled submit while pending, a failed response, and navigation away before the response arrives.

## Verification

Run dart formatting checks, Flutter analysis, and widget tests. Exercise platform-specific flows and build variants where affected.

## Reference

- [Flutter documentation](https://docs.flutter.dev/)
