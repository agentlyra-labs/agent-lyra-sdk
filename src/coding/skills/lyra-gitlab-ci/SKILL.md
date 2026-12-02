---
name: lyra-gitlab-ci
description: "Implement and review GitLab pipelines, rules, runner boundaries, and deployment jobs."
---

# GitLab CI

## Inspect the project

Read includes, workflow rules, job rules, runner tags, protected refs, and environment approvals. Determine which pipeline types should run each job.

## Implementation practices

- Use workflow and job rules to avoid duplicate pipelines. Declare job dependencies explicitly and transfer only the necessary artifacts.
- Separate merge-request verification from publishing and deployment. Use least-privilege job tokens and keep protected secrets restricted to approved jobs and refs.
- Avoid interpolating untrusted variables into shell syntax. Use protected environments and serialized deployments when jobs share a target.

## Guardrails and trade-offs

- Key caches by dependencies and relevant runtime settings. Set artifact lifetime and exclude secrets, private fixtures, and extraneous build output.
- Handle manual, skipped, and failed dependencies deliberately. Confirm retry behavior for writes and preserve the correct commit identity through deployment.

## Decisions to check

Distinguish variables available during config evaluation from those created in a job. Verify matrix job names and needs relationships where partial fan-out is intentional. Review whether shared runners and artifacts cross trust boundaries.

## Review scenario

For a release job, verify it cannot run with protected credentials from an untrusted branch and that a required test failure blocks publication.

## Verification

Validate with the project's CI lint and exercise expected branch, merge request, and tag conditions. Check job graph, artifact transfer, and cancellation behavior.

## Reference

- [GitLab CI documentation](https://docs.gitlab.com/ci/yaml/)
