---
name: lyra-github-actions
description: "Review GitHub Actions triggers, job dependencies, artifacts, and permission boundaries."
---

# GitHub Actions

## Inspect the project

Identify triggers, trust levels, reusable workflows, protected environments, and job permissions. Trace inputs from event payloads into commands and artifacts.

## Implementation practices

- Give the workflow and each job only the required permissions. Separate pull-request validation from privileged deployment and production credentials.
- Use approved action versions and the repository's pinning policy. Reuse checked-in scripts and control concurrency for shared deployment environments.
- Pass untrusted event data through validated environment variables or structured inputs. Keep untrusted pull-request code away from jobs with privileged tokens or secrets.

## Guardrails and trade-offs

- Use explicit timeouts and report relevant artifacts with deliberate retention. Keep credentials and private test data out of logs, cache keys, and artifacts.
- Use caches whose keys reflect dependencies and trust boundaries. Treat restored artifacts as data and validate provenance where they feed privileged work.

## Decisions to check

Review whether a workflow uses pull_request_target, workflow_run, or reusable workflow inputs when permissions change. Validate artifact identity before a privileged job consumes it. Use federated credentials where the repository already supports them and scope trust to the intended ref or environment.

## Review scenario

For a deploy workflow, verify a fork PR runs validation without gaining the permissions or inputs used by the deployment job.

## Verification

Validate workflow syntax and test representative trigger paths on an appropriate branch. Review token permissions, environment approval, artifact retention, and cancellation behavior.

## Reference

- [GitHub Actions documentation](https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions)
