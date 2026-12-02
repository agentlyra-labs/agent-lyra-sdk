---
name: lyra-kubernetes
description: "Review Kubernetes workload manifests, rollout behavior, and operational boundaries."
---

# Kubernetes

## Inspect the project

Check the cluster version, namespace, deployment method, and existing security and resource policies. Locate the controller and rendered manifests.

## Implementation practices

- Define readiness, liveness, and startup probes according to their distinct jobs. Set resource requests from measured demand and consider limits and disruption policy.
- Review rollout strategy, termination grace, and stateful storage requirements. Confirm selectors and services match the intended pods.
- Use least-privilege service accounts and restrict container privileges and network access according to the project. Keep secrets in approved stores and references.

## Guardrails and trade-offs

- Validate the rendered manifests and API versions. Check whether changes to immutable fields require a controlled replacement.
- Track events, rollout state, error rates, and saturation. Rehearse rollback with dependencies and persistent state accounted for.

## Decisions to check

Confirm that resource changes target the correct namespace and context. Inspect the rendered output for privilege, image, and storage changes before rollout. Use deployment status and application metrics to determine readiness from a user's perspective.

## Review scenario

For an API rollout, verify readiness becomes false before new traffic is accepted during drain and that old pods complete in-flight work as designed.

## Verification

Run manifest and policy checks, and verify deployment in a test namespace where available. Report health, rollout, resource, and rollback observations.

## Reference

- [Kubernetes documentation](https://kubernetes.io/docs/concepts/)
