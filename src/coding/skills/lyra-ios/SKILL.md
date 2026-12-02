---
name: lyra-ios
description: "Implement iOS features across UI state, lifecycle, concurrency, and permissions."
---

# iOS

## Inspect the project

Check the deployment targets, Xcode and Swift versions, SwiftUI or UIKit boundaries, schemes, and signing requirements for the task.

## Implementation practices

- Keep UI updates on the appropriate main actor and adopt structured concurrency consistent with the project. Handle task cancellation and lifecycle transitions.
- Define navigation and state ownership clearly. Cover Dynamic Type, VoiceOver labels, safe areas, and differing layout sizes.
- Request permissions close to the feature that needs them and handle denial. Keep sensitive data in approved storage and validate inbound URLs and inputs.

## Guardrails and trade-offs

- Avoid retaining short-lived UI objects across asynchronous work. Inspect Swift concurrency diagnostics and persistence migration behavior where relevant.
- Verify differences between simulator and physical device for platform integrations. Measure performance with representative devices and build settings.

## Decisions to check

Match persistence and file protection to product requirements. Observe cancellation when leaving a view and review structured concurrency ownership. Check migration and upgrade behavior using test app data across the affected deployment targets.

## Review scenario

For a data-loading screen, test cancellation when the view disappears and verify slow responses cannot update stale state.

## Verification

Run the project's build and tests for affected schemes. Verify simulator and physical device flows as applicable, and report platform checks that require access.

## Reference

- [iOS documentation](https://developer.apple.com/documentation/)
