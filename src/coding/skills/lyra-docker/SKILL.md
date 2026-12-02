---
name: lyra-docker
description: "Build and review Docker images, container startup, and Compose configuration."
---

# Docker

## Inspect the project

Identify the target OS and architecture, supported runtime, build context, and deployment expectations. Read existing Dockerfiles and ignore rules.

## Implementation practices

- Use a trusted base image and a reproducible dependency install. Separate build and runtime stages where helpful and ship only runtime files.
- Keep package caches and unrelated files out of the runtime image. Choose image versions or digests according to the project's update policy.
- Keep secrets out of build arguments, layers, and copied files. Use the build or runtime secret mechanism and run with the minimum required privileges.

## Guardrails and trade-offs

- Ensure executable permissions, signal delivery, startup dependencies, and health behavior match the deployment. Persist required state through the approved storage mechanism.
- Measure image size and build timings when optimizing. Keep dependencies and cache boundaries aligned with the files that invalidate them.

## Decisions to check

Check whether build args or context changes invalidate dependency layers. Review entrypoints for shell wrappers that swallow signals or exit codes. Validate the container when its root filesystem or build environment is more constrained than the local machine.

## Review scenario

For an API container, confirm the process receives shutdown signals, stops accepting work, and drains outstanding requests within the orchestrator deadline.

## Verification

Build and run the target image locally with synthetic configuration. Check health, startup failure, filesystem permissions, shutdown, and required architectures.

## Reference

- [Docker documentation](https://docs.docker.com/build/building/best-practices/)
