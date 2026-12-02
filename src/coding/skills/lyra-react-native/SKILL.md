---
name: lyra-react-native
description: "Implement React Native screens and interactions across supported platforms."
---

# React Native

## Inspect the project

Check React Native version, Expo or native workflow, navigation library, platform versions, and configured build variants.

## Implementation practices

- Use existing component and navigation patterns. Handle safe areas, keyboard interactions, screen reader labels, and layouts for the supported device sizes.
- Keep network requests cancellable and design states for loading, offline, retry, and failure. Account for app lifecycle and foreground changes.
- Minimize overdraw and render work in long lists using the project's list primitives, stable keys, and measured optimization.

## Guardrails and trade-offs

- Request platform permissions when needed and handle rejection gracefully. Keep secrets out of application bundles and sensitive data in appropriate storage.
- Review native module compatibility, platform differences, and release build behavior when changing dependencies.

## Decisions to check

Test lifecycle differences around push notifications, background activity, and restoring navigation state when relevant. Check that sensitive screens and local state respect platform policies. Validate accessibility with actual platform controls where simulator behavior differs.

## Review scenario

For a list with an input form, exercise scroll performance, keyboard overlap, screen reader focus, and empty results on both platforms.

## Verification

Run JavaScript checks and device or emulator tests on applicable platforms. Verify release configuration for native dependency or permission changes.

## Reference

- [React Native documentation](https://reactnative.dev/docs/getting-started)
