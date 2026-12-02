---
name: lyra-cucumber
description: "Write and maintain executable Gherkin acceptance scenarios and Cucumber step definitions."
---

# Cucumber

## Inspect the project

Identify the Cucumber implementation, feature paths, step language, runner, and tags. Clarify the business rule and observable result before choosing acceptance examples.

## Implementation practices

- Use Given for relevant state, When for the action, and Then for an observable outcome. Keep scenarios concise and use domain language in place of UI click sequences.
- Use Scenario Outline for meaningful input variations. Keep Background short and limit it to context shared by every scenario in its scope.
- Use typed or parameterized expressions for reusable steps. Keep implementation in helper code, and avoid broad step patterns that collide or hide missing behavior.

## Guardrails and trade-offs

- Create state per scenario using the runner's context or world. Ensure hooks give predictable cleanup under parallel execution and keep real credentials and account data out of fixtures and reports.
- Tag suites by execution intent and make skipped or quarantined cases visible. Prefer acceptance assertions over inspecting incidental internal state.

## Decisions to check

Choose acceptance-test boundaries by the business risk. Use a browser for a user-facing contract and a service adapter for rules that can be verified directly. Keep feature files readable by domain experts and share state only within the current scenario.

## Review scenario

For a checkout rule, describe eligibility and the resulting user-visible price. Cover boundary amounts in an outline and keep browser navigation inside the steps.

## Verification

Run the affected scenarios, check undefined and ambiguous steps, and confirm the feature works independently and under the repository's parallel runner.

## Reference

- [Cucumber documentation](https://cucumber.io/docs/bdd/better-gherkin/)
