---
name: lyra-redis
description: "Implement and review Redis caches, keys, expiration, and failure handling."
---

# Redis

## Inspect the project

Identify the deployment topology, client, eviction policy, consistency expectations, and data durability requirements.

## Implementation practices

- Use predictable key namespaces and explicit expiration where needed. Design for cache misses and define what staleness is acceptable.
- Use atomic commands or small reviewed scripts for multi-step invariants. Confirm cluster slot behavior if one operation touches multiple keys.
- Set client timeouts, bounded retries, and fallbacks. Keep the authoritative result safe when Redis is delayed, unavailable, or evicts keys.

## Guardrails and trade-offs

- Scope access with configured authentication and least privilege. Keep sensitive data out of key names and logs, and review what value data can be cached.
- Use bounded iteration or targeted key checks for maintenance. Track memory, latency, eviction, and connection behavior before tuning.

## Decisions to check

Define whether cached data may be shared across tenants or permission scopes before designing keys. Align expiration jitter, request coalescing, and loader concurrency with workload when stampedes are material. Treat distributed locks as a separate correctness concern and document failure assumptions.

## Review scenario

For cache invalidation after a write, test the hit, miss, concurrent update, and backend fallback with a realistic expiration policy.

## Verification

Test the code against the target topology or an appropriate fixture. Verify expiry and recovery under simulated Redis unavailability.

## Reference

- [Redis documentation](https://redis.io/docs/latest/develop/)
