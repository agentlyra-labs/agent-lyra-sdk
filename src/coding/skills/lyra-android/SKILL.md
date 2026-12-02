---
name: lyra-android
description: "Implement Android behavior across lifecycle, persistence, permissions, and device variations."
---

# Android

## Inspect the project

Check target and minimum SDK levels, Kotlin or Java, Compose or Views, Gradle modules, and build variants.

## Implementation practices

- Use project architecture for UI state and data ownership. Cover lifecycle recreation and distinguish ephemeral UI state from persisted application data.
- Keep database, network, and expensive work off the main thread. Scope coroutines or equivalent work to the owner and handle cancellation correctly.
- Use supported permission flows and preserve a usable denied state. Validate intent and deep-link data, and restrict exported components.

## Guardrails and trade-offs

- Use platform-approved storage for sensitive data, and avoid secrets in APK resources or diagnostics.
- Design for accessibility, localization, and device configuration changes. Measure UI responsiveness and battery-sensitive work before tuning.

## Decisions to check

Review configuration changes, saved-state behavior, and background work constraints. Use WorkManager or the project's supported scheduling mechanism for deferrable work when it fits the requirement. Verify locale and text-scale behavior for changed UI.

## Review scenario

For a screen dependent on permissions, verify initial denial, returning from settings, and activity recreation without duplicate requests.

## Verification

Run Gradle checks and appropriate local and instrumented tests. Verify affected API levels, build variants, and accessibility behavior.

## Reference

- [Android documentation](https://developer.android.com/topic/architecture)
