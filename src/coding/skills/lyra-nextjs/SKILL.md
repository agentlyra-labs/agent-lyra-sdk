---
name: lyra-nextjs
description: "Implement and review routing, rendering, caching, and mutations in Next.js applications."
---

# Next.js

## Inspect the project

Identify App Router or Pages Router, the installed Next.js version, deployment runtime, and current cache policy. Locate the route, data owner, and authentication boundary.

## Implementation practices

- In App Router, use Server Components for server-only reads. Keep client boundaries narrow for interactivity and pass serializable props. Use the router's existing loading, error, and layout patterns.
- Decide per route whether content can be shared, revalidated, or rendered for an individual user. Check the installed version's fetch and route defaults before relying on them.
- Validate and authorize each mutation and route handler against its resource. Keep privileged modules and secrets server-side. Validate route parameters and redirect destinations.

## Guardrails and trade-offs

- Confirm that public environment variables and rendered props contain only public data. Review image sources, CSP, and permissions for remote content according to repository policy.
- Avoid duplicate client requests when a route already provides the data. Measure production JavaScript and server latency before changing code splitting or streaming behavior.

## Decisions to check

Keep cache invalidation close to the mutation that makes data stale. Check static versus dynamic output during the build and validate downstream CDN behavior for personalized routes. Use the project's framework APIs for metadata and image sizing rather than maintaining parallel client-side logic.

## Review scenario

For account details, authorize the owner on the server and exercise navigation with two test users. Confirm that a cache hit cannot reuse one user's private content for another.

## Verification

Run the production build and route tests. Verify loading and error boundaries, hydration, authenticated responses, cache invalidation after mutation, and the deployed runtime's supported APIs.

## Reference

- [Next.js documentation](https://nextjs.org/docs)
